---
title: Building and testing a web component library
description:
  How to structure a web component library as a monorepo and develop each
  component on its own in Storybook. The same stories run as interaction tests
  in a real browser, check accessibility with axe, and show unintended style
  changes in visual tests.
draft: true
date: 2026-12-28
tags:
  - posts
  - web components
  - design systems
  - testing
  - lit
series:
  name: Building a design system with web components
  part: 4
---

The components in a design system are used all over a product. They're built and
tested on their own, where each one can be seen in every state it has, before a
feature uses them.

The tests cover what a component does and how it looks, and not the code behind
it. When one fails, something has changed that consumers would notice.

## Building components in a workspace

A design system can be split into two packages: `core` for core components such
as a button, and `trading` for
[recipes](/blog/what-belongs-in-a-design-system/), which put those together for
a product domain, such as a price tile for trading. One repository holds both,
as a workspace that links the packages to each other.

```text
apps/
  docs/        Documentation site, built with the packages
  storybook/   Shows the components from all packages
packages/
  core/        Core components
  tokens/      Token definitions for all packages
  trading/     Recipes
```

A change to the button can be tried in the price tile straight away, before
either package is released. The documentation site, or a small test app, tests
the public API of the components by using it in the same way that consumers do.

The token definitions have a package of their own. Its build
[generates the stylesheet and the component styles](/blog/bundling-lit-design-tokens/)
for `core` and `trading`, so a new value for a token is in the same pull request
as its effect on the components. The same definitions can generate tokens for
other platforms too, such as iOS and Android.

### Storybook shows each component on its own

[Storybook](https://storybook.js.org/) renders each component in isolation. Each
component gets a story called Playground, with a control for each option in its
API. It's where a component is developed, as a change to the code shows in the
story straight away. It's also used for exploratory testing, by changing the
controls to see how the component responds, such as how the button fits a long
label.

{% example "lit-design-system/part-4/03-button.stories.ts" %}

Storybook
[creates the controls](https://storybook.js.org/docs/get-started/frameworks/web-components-vite#custom-elements-manifest)
and the component's documentation from the
[custom elements manifest](/blog/designing-a-public-api-for-web-components/#the-element-manifest-records-whats-public),
a JSON file generated from the code that lists each component's API. The
controls and the documentation can't list an attribute that the button doesn't
have.

### Shared code goes in a base class or a controller

Some components need the same code. Controls such as a text input and a select
have a `name` and a `value`, submit them with the form around them, and dispatch
`change` when someone changes the value, so that goes in a base class.

{% example "lit-design-system/part-4/01-form-control.ts" %}

The select component extends it, and only adds what makes it a select.

{% example "lit-design-system/part-4/02-select.ts", "class" %}

The form field is a separate component. It puts a label and a validation message
around any of these controls, so each control doesn't need its own.

A component can only extend one class, so a base class suits components that are
the same kind of thing. Behaviour that different kinds of component share goes
in a [reactive controller](https://lit.dev/docs/composition/controllers/)
instead. It's a separate object that's told when its component connects and
disconnects, so it can add its own listeners and
[clean up after itself](/blog/cleaning-up-after-web-components-with-using-and-disposablestack/).

Code that only one component needs stays in that component.

## Testing components in Storybook

Stories can test a component's behaviour, its styles and its accessibility.

### Interaction tests are stories

Each component has a Tests group, with its interaction tests and visual tests in
groups of their own. An interaction test uses a component in the way that
someone would. A native button inside a shadow root can't submit a form outside
it, so `ds-button` has code to do it, which the Submit story tests by putting
the button in a form and pressing it in its `play` function.

{% example "lit-design-system/part-4/04-button.interaction.stories.ts" %}

Storybook's
[Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
runs every story as a test in a real browser. When one fails, the same story can
be opened in Storybook to see what went wrong.

### Visual tests cover the styles

Visual tests check how a component looks in each of its variants and states, by
comparing a screenshot of each story with its baseline.

The button's Default story shows every colour and variant together. It takes the
options from
[the lists that the button's module exports](/blog/designing-a-public-api-for-web-components/#attributes-for-options-that-the-design-system-controls),
so a new one is tested as soon as it's added.

{% example "lit-design-system/part-4/05-button.visual.stories.ts", "default" %}

The Hover and Focus stories extend it, and use the
[pseudo states addon](https://www.npmjs.com/package/storybook-addon-pseudo-states)
to apply the styles for each state without anyone interacting with the button.

{% example "lit-design-system/part-4/05-button.visual.stories.ts", "states" %}

[Chromatic](https://www.chromatic.com/docs/visual/) is a hosted service for
visual tests, from the team behind Storybook. It takes a screenshot of every
story in both light and dark, and reports any that differ from their baseline on
the pull request. When a change is intended, a designer can see it next to the
baseline and accept it before the pull request is merged.

[Vitest can compare screenshots](https://vitest.dev/guide/browser/visual-regression-testing)
as well, which is a free solution that keeps the baselines in the repository.

Using the same groups and the same names for the visual stories in every
component keeps the layout of the menu consistent. The interaction tests depend
on what the component does, such as the button submitting a form.

```text
Button
  Playground
  Tests
    Interaction
      Submit
    Visual
      Default
      Hover
      Focus
Select
  Playground
  Tests
    Interaction
      Change
    Visual
      Default
      Hover
      Focus
```

### Accessibility checks run on every story

Storybook's
[accessibility addon](https://storybook.js.org/docs/writing-tests/accessibility-testing)
runs [axe](https://github.com/dequelabs/axe-core) on each story as part of the
test run. It finds problems such as text without enough contrast, a control
without a label, or ARIA that's used incorrectly, and with the addon's `test`
parameter set to `"error"`, any of them fails the run. The Default story has
every colour and variant, so the contrast of each one is checked.

These checks aren't a replacement for an accessibility audit. Axe can find a
button that has no label, but it can't tell whether the label makes sense, or
how well a component works with a keyboard or a screen reader. An audit covers
these by testing the components with assistive technology, both on their own and
in the features that use them.

## What's next

The next post creates a price tile for trading, by putting a design system's
components together inside a product feature. It covers what the tile takes from
the design system and what it adds, how prices go in and the trader's choice
comes out, and how to name design tokens for a product domain. It also looks at
when a component like this is ready to move into the design system, for other
teams to use.
