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
  name: Building a design system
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

## Testing the public API

A test that looks for a class name in the shadow root fails when the template
changes, even if the button works as it did before. The tests find an element by
its role and its label instead, so the code inside a component can be rewritten
without rewriting its tests.

### Component tests are stories

Each test is a story too, kept apart from Playground in a Tests group under the
component.

A component test covers the behaviour that the component adds, and not what the
browser already provides. A native button inside a shadow root can't submit a
form outside it, so `ds-button` has code to do it. The Submit story puts the
button in a form, and its `play` function presses it.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "submit" %}

Storybook's
[Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
runs every story as a test in a real browser. When one fails, the same story can
be opened in Storybook to see what went wrong.

### Visual tests cover the styles

A change to one token can alter every component that uses it without failing a
component test. A visual test compares a screenshot of a component with one
that's already been approved.

The button's Visual story shows every colour and variant together. It takes the
options from the button's module, so a new one is tested as soon as it's added.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "visual" %}

The Hover and Focus stories extend it. The
[pseudo states addon](https://www.npmjs.com/package/storybook-addon-pseudo-states)
applies the styles for each state, so they show without anyone interacting with
the button.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "states" %}

[Vitest can take and compare the screenshots](https://vitest.dev/guide/browser/visual-regression-testing),
which are then kept in the repository and updated with the code. A hosted
service stores them and gives the team somewhere to review them instead.
[Chromatic](https://www.chromatic.com/docs/visual/) suits a design system that
already uses Storybook, as every story becomes a visual test without any more
code.

Each story is compared in both light and dark. When a change is intended, a
designer can see it next to the approved version and accept it before the pull
request is merged.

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

### The manifest shows changes to the API

Tests cover how the API behaves, but adding to it doesn't fail any of them. The
manifest is committed with the code, and the build fails if it doesn't match the
components. Any change to the API then has to be part of the pull request that
makes it, such as adding the `icon` slot to the button.

{% exampleDiff "lit-design-system/part-4/05-manifest.json", "lit-design-system/part-4/06-manifest.json" %}

A reviewer can see what's being added before consumers start to use it. A line
that's removed is a breaking change.

## What's next

The next post creates a price tile, by putting a design system's components
together inside a product feature.
