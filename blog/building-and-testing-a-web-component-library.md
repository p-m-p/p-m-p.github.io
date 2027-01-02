---
title: Building and testing a web component library
description:
  How to structure a web component library as a monorepo and develop each
  component on its own in Storybook. The same stories run as component tests in
  a real browser, check accessibility with axe, and show unintended style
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

The design system publishes two packages: `core` for core components such as a
button, and `trading` for [recipes](/blog/what-belongs-in-a-design-system/),
which put those together for a product domain, such as a price tile for trading.
One repository holds both, as a workspace that links the packages to each other.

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

[Storybook](https://storybook.js.org/) renders each component in isolation.
Every component has a story called Playground, with a control for each option in
its API. It's where a component is developed, as a change to the code shows in
the story straight away. It's also used for exploratory testing, by changing the
controls to see how the component responds, such as how the button fits a long
label.

{% example "lit-design-system/part-4/03-button.stories.js" %}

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

{% example "lit-design-system/part-4/01-form-control.js" %}

The select component extends it, and only adds what makes it a select.

{% example "lit-design-system/part-4/02-select.js", "class" %}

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

Each component in the library has tests in Storybook for its behaviour, its
styles and its accessibility.

### Component tests are stories

The Tests group under each component has stories that test its interactions. A
native button inside a shadow root can't submit a form outside it, so
`ds-button` has code to do it, which the Submit story tests by putting the
button in a form and pressing it in its `play` function.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "submit" %}

Storybook's
[Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
runs every story as a test in a real browser. When one fails, the same story can
be opened in Storybook to see what went wrong.

### Visual tests cover the styles

Visual tests check how a component looks in each of its variants and states, by
comparing a screenshot of each story with its baseline.

The button's Visual story shows every colour and variant together. It takes the
options from
[the lists that the button's module exports](/blog/designing-a-public-api-for-web-components/#attributes-for-options-that-the-design-system-controls),
so a new one is tested as soon as it's added.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "visual" %}

The Hover and Focus stories extend it, and use the
[pseudo states addon](https://www.npmjs.com/package/storybook-addon-pseudo-states)
to apply the styles for each state without anyone interacting with the button.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "states" %}

[Vitest can take and compare the screenshots](https://vitest.dev/guide/browser/visual-regression-testing),
which are then kept in the repository and updated with the code. A hosted
service stores them and gives the team somewhere to review them instead.
[Chromatic](https://www.chromatic.com/docs/visual/) suits a design system that
already uses Storybook, as every story becomes a visual test without any more
code.

Each story is compared in both light and dark. When a change is intended, a
designer can see it next to the baseline and accept it before the pull request
is merged.

Every component uses the same names for these stories, so the menu always has
the same layout. A test for something that only one component does is listed
with them, such as the button submitting a form.

```text
Button
  Playground
  Tests
    Visual
    Hover
    Focus
    Submit
Select
  Playground
  Tests
    Visual
    Hover
    Focus
```

### Accessibility checks run on every story

Storybook's
[accessibility addon](https://storybook.js.org/docs/writing-tests/accessibility-testing)
runs [axe](https://github.com/dequelabs/axe-core) on each story as part of the
test run. With its `test` parameter set to `"error"`, a problem such as a colour
without enough contrast for its label fails the run. The Visual story has every
colour and variant, so they're all checked without a test of their own.

## What's next

The next post creates a price tile, by putting a design system's components
together inside a product feature.
