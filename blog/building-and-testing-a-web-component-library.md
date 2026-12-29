---
title: Building and testing a web component library
description:
  A bug in a design system's button reaches every feature that uses it. Building
  components on their own, and testing them through their public API, makes them
  safe to change without checking the whole product.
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

Core's button is used all over the product, so a bug in it reaches every feature
at once. Core components are built and tested on their own, where each one can
be seen in every state it has, before a feature uses them.

The tests use a component's public API and not the code behind it. When one
fails, something has changed that consumers would notice.

## Building components in a workspace

Core and the recipes are separate packages, but they're built together. One
repository holds both, as a workspace that links the packages to each other.

```text
packages/
  core/        @ds/core
    tokens/    Definitions for core's tokens
  trading/     @ds/trading
    tokens/    Definitions for the recipes' tokens
storybook/     Shows the components from both packages
docs/          Documentation site, built with the packages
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
the product. Most stories are one state of it, such as an outlined button or a
disabled one. The last one here shows every colour and variant together.

{% example "lit-design-system/part-4/03-button.stories.js" %}

The other stories only set what's different, using the button's own attributes
and slots. Storybook reads the rest of the API from the element manifest, and
turns it into documentation with a control for each option. The documentation
can't list an attribute that the button doesn't have.

The
[pseudo states addon](https://www.npmjs.com/package/storybook-addon-pseudo-states)
shows a story with its hover or focus styles applied, so they can be reviewed
without a pointer or keyboard.

### Shared code goes in a base class or a controller

Some components need the same code. Every form control has a `name` and a
`value`, and submits them with the form around it, so that goes in a base class.

{% example "lit-design-system/part-4/01-form-control.js" %}

The select extends it, and only adds what makes it a select.

{% example "lit-design-system/part-4/02-select.js", "class" %}

Core's form field is a separate component. It puts a label and a validation
message around any of these controls, so each control doesn't need its own.

A component can only extend one class, so a base class suits components that are
the same kind of thing. Behaviour that different kinds of component share goes
in a [reactive controller](https://lit.dev/docs/composition/controllers/)
instead. It's a separate object that's told when its component connects and
disconnects, so it can add its own listeners and
[clean up after itself](/blog/cleaning-up-after-web-components-with-using-and-disposablestack/).

Code that only one component needs stays in that component.

## Testing the public API

A test that looks for a class name in the shadow root fails when the template
changes, even if the button works as it did before. The tests for core only use
what a consumer can, so the code inside a component can be rewritten without
rewriting its tests.

### Component tests use the button as its consumers do

Shadow roots, focus and form submission all belong to the browser, so the tests
run in a real one with [Vitest](https://vitest.dev/guide/browser/). This one
puts the button in a form and presses it.

{% example "lit-design-system/part-4/04-button.test.js", "submit" %}

It finds the button by its role and name
[instead of a test ID](/blog/stop-using-test-ids/), so it also fails if the
button stops being a button to assistive technology.

### Accessibility checks run on every story

Storybook runs [axe](https://github.com/dequelabs/axe-core) on each story and
fails the ones with a problem, such as a colour without enough contrast for its
label. A new story is checked without a test of its own, so every colour and
variant should be in one.

Axe checks what's on the page, but not how it behaves. Whether the button can be
reached and pressed from the keyboard needs a component test.

{% example "lit-design-system/part-4/04-button.test.js", "keyboard" %}

### Visual tests cover the styles

A change to one token can alter every component that uses it without failing a
component test. A visual test takes a screenshot and compares it with one that's
already been approved.

{% example "lit-design-system/part-4/05-button.visual.test.js", "rest" %}

One screenshot covers every colour and variant at rest. Only one button can be
hovered at a time, so each hover style needs a screenshot of its own.

{% example "lit-design-system/part-4/05-button.visual.test.js", "hover" %}

The browser moves its real pointer over the button, so the component doesn't
need a class for the test to set. Focus is tested in the same way, by tabbing to
the button. The tokens have light and dark values, so the tests run in both
colour schemes.

When a change is intended, the new screenshot is approved in the same pull
request, where a designer can see it next to the old one. Text renders
differently from one machine to another, so the screenshots are always taken in
the same environment, such as a container.

### The manifest shows changes to the API

Tests cover how the API behaves, but adding to it doesn't fail any of them. The
manifest is committed with the code, and the build fails if it doesn't match the
components. Any change to the API then has to be part of the pull request that
makes it, such as adding the `icon` slot to the button.

{% exampleDiff "lit-design-system/part-4/06-manifest.json", "lit-design-system/part-4/07-manifest.json" %}

A reviewer can see what's being added before consumers start to use it. A line
that's removed is a breaking change.

## What's next

The next post creates the price tile, by putting core components together inside
a product feature.
