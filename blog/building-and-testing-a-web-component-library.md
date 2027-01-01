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

The tests use a component's public API and not the code behind it. When one
fails, something has changed that consumers would notice.

## Building components in a workspace

The design system has two packages: `@ds/core` for general components such as a
button, and `@ds/trading` for [recipes](/blog/what-belongs-in-a-design-system/),
which put those together for a product domain, such as a price tile for trading.
One repository holds both, as a workspace that links the packages to each other.

```text
apps/
  docs/        Documentation site, built with the packages
  storybook/   Shows the components from both packages
packages/
  core/        @ds/core
    tokens/    Definitions for the core tokens
  trading/     @ds/trading
    tokens/    Definitions for the trading tokens
```

A change to the button can be tried in the price tile straight away, before
either package is released. The documentation site installs the packages as
they'll be published, so a file that's missing from one of them is found before
a release and not after it. A small test app does the same job for a design
system without a documentation site.

Each package keeps its token definitions with its components. The build
[generates the stylesheet and the component styles](/blog/bundling-lit-design-tokens/)
from them, so a new value for a token is in the same pull request as its effect
on the components.

### Storybook shows each component on its own

[Storybook](https://storybook.js.org/) renders a component without the rest of
the product. Every component has a story called Playground, with a control for
each option in its API.

{% example "lit-design-system/part-4/03-button.stories.js" %}

Storybook creates the controls from the element manifest, along with the
component's documentation. Neither can list an attribute that the button doesn't
have.

Stories for tests are kept apart from it, in a Tests group under the component.
The button's Visual story shows every colour and variant together.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "visual" %}

Every component uses the same names, so the menu always has the same layout. A
test for something that only one component does goes in its Tests group too,
such as the button submitting a form.

```text
Button
  Playground
  Tests
    Visual
    Submit
Select
  Playground
  Tests
    Visual
```

### Shared code goes in a base class or a controller

Some components need the same code. Every form control has a `name` and a
`value`, and submits them with the form around it, so that goes in a base class.

{% example "lit-design-system/part-4/01-form-control.js" %}

The select extends it, and only adds what makes it a select.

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
changes, even if the button works as it did before. The tests only use what a
consumer can, so the code inside a component can be rewritten without rewriting
its tests.

### Component tests are stories

A component test covers the behaviour that the component adds, and not what the
browser already provides. A native button inside a shadow root can't submit a
form outside it, so `ds-button` has code to do it. The Submit story puts the
button in a form, and its `play` function presses it.

{% example "lit-design-system/part-4/04-button.tests.stories.js", "submit" %}

Storybook's
[Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
runs every story as a test in a real browser. When one fails, the same story can
be opened in Storybook to see what went wrong.

### Accessibility checks run on every story

Storybook's
[accessibility addon](https://storybook.js.org/docs/writing-tests/accessibility-testing)
runs [axe](https://github.com/dequelabs/axe-core) on each story as part of the
test run. With its `test` parameter set to `"error"`, a problem such as a colour
without enough contrast for its label fails the run. The Visual story has every
colour and variant, so they're all checked without a test of their own.

### Visual tests cover the styles

A change to one token can alter every component that uses it without failing a
component test. A visual test compares a screenshot of a component with one
that's already been approved.

[Vitest can take and compare the screenshots](https://vitest.dev/guide/browser/visual-regression-testing),
which are then kept in the repository and updated with the code. A hosted
service stores them and gives the team somewhere to review them instead.
[Chromatic](https://www.chromatic.com/docs/visual/) suits a design system that
already uses Storybook, as every story becomes a visual test without any more
code.

The Visual story covers every colour and variant, in both light and dark. The
[pseudo states addon](https://www.npmjs.com/package/storybook-addon-pseudo-states)
shows a story with its hover or focus styles applied, so those can be compared
too.

When a change is intended, a designer can see it next to the approved version
and accept it before the pull request is merged.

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
