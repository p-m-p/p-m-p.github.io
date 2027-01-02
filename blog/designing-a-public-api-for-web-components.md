---
title: Designing a public API for web components
description:
  A web component's public API is made up of its attributes, slots, events,
  custom properties and CSS parts. Consistent names and a custom elements
  manifest keep it predictable for the teams that use it, and show when a change
  would break it.
draft: true
date: 2026-12-27
tags:
  - posts
  - web components
  - design systems
  - lit
  - architecture
series:
  name: Building a design system with web components
  part: 3
---

A component's public API is what lets other teams use it without knowing how it
works inside. For a custom element, that's its attributes and properties, slots,
events, custom properties and CSS parts. Everything else is private to its
shadow root, so a new version can change it without breaking the component's
consumers.

A design system's components are used all over a product, so whatever they make
public is hard to take back. Renaming one of a button's attributes means a
change in every place that sets it. Each addition needs a reason, and the kind
that gives away the least control while still doing the job.

## What a component makes public

Each part of a component's public API has a different purpose. Attributes choose
between options, slots take content, and events tell the page what has happened.
Custom properties and CSS parts change how the component looks. The more freedom
one of them gives consumers, the more the design system has to keep the same in
later versions.

### Attributes for options that the design system controls

An attribute suits a choice between options that have already been designed. The
button's `color` and `variant` are both a short list of names, and `disabled` is
on or off as it is on a native button.

{% example "lit-design-system/part-3/01-button.ts", "options" %}

The types come from the lists, so each option is only written once. The button's
module exports both, which lets stories, tests and documentation go through
every option without keeping a list of their own.

Every combination is one that the design system provides, so it can be checked
for contrast and changed later without a change to its consumers. The defaults
matter as much as the names, as most buttons only set what's different.

### Slots for content

A slot suits anything that the component can't know in advance. The label goes
in the button's default slot, and an icon has a slot of its own.

{% example "lit-design-system/part-3/01-button.ts", "template" %}

The button decides where the icon goes and how much space is around it. The
consumer decides which icon it is.

{% example "lit-design-system/part-3/02-button-with-icon.html" %}

The icon is a component too, which sets its size and colour. An `icon` attribute
on the button would have to pass the name on to it, and repeat any other option
that the icon has. With a slot, the button doesn't need to know about the icon's
API.

Slots can also make a component
[polymorphic](/blog/how-to-create-polymorphic-web-components/), so it works with
whichever element the page gives it. The typography component styles the heading
it's given, instead of rendering one, so the page decides on the level of the
heading.

{% example "lit-design-system/part-3/03-typography.html" %}

The `variant` sets the type styles on the slot, and the heading inside inherits
them.

{% example "lit-design-system/part-3/04-typography.ts", "styles" %}

### Events that behave like native ones

Consumers should be able to listen to a component in the same way as a native
element. The button needs nothing for this, as a `click` inside its shadow root
reaches the page by itself.

Submitting a form is different, as the button inside the shadow root isn't part
of the form around it. The component needs a `type` of its own, and has to
submit or reset the form itself through ElementInternals.

{% exampleDiff "lit-design-system/part-3/01-button.ts", "lit-design-system/part-3/05-button-type.ts", "properties" %}

A `click` leaves the shadow root because it's a
[composed](https://developer.mozilla.org/en-US/docs/Web/API/Event/composed)
event. A `change` event isn't, so a select component has to dispatch its own
when someone chooses an option.

{% example "lit-design-system/part-3/06-select.ts", "event" %}

Consumers read the new `value` from the element, as they would with a native
select.
[Building custom form fields with ElementInternals](/blog/building-custom-form-fields-with-elementinternals/)
covers the rest of what a field needs to take part in a form.

### Custom properties for single values

A custom property lets one value change and leaves the rest of the styles alone.
The button has a token for the radius of its corners, which takes its value from
one of the design system's tokens.

{% example "lit-design-system/part-3/styles/button.ts" %}

This module is generated from the token definitions, as
[Bundling design tokens for Lit web components](/blog/bundling-lit-design-tokens/)
describes. The button adds the properties to its host element, and uses the
token in its styles.

{% example "lit-design-system/part-3/01-button.ts", "styles" %}

Changing `--ds-radius-medium` for the page changes every component that uses it.
Setting `--button-radius` only changes the buttons it's set on, such as those
that sit side by side in a toolbar.

{% example "lit-design-system/part-3/07-button-radius.css" %}

The name of each token is public too, so renaming one in the definitions is a
change to the button's API.

### CSS parts for elements that are open to change

A part opens an element in the shadow root to any style. With `part="label"` on
the button's label, consumers can change its font, spacing or layout with
`ds-button::part(label)`.

In a design system, parts are an escape hatch for the rare cases that really
need to change how an element is rendered, without the component's API having to
change for each one. Like a slot or a token, a part is public API that the
design system has to maintain.

## Keeping the API consistent and stable

A public API only helps if teams can rely on it, both from one component to the
next and over time. That takes names that every component shares, a record of
what's public, and an agreement on which changes break it.

### Components share the same names

Anything that does the same job has the same name in every component. An icon
goes in the `icon` slot of a button, a link or an input, so someone who has used
one of them already knows how to use the others.

{% example "lit-design-system/part-3/08-icon-slots.html" %}

If the link called its slot `start-icon` instead, there would be two names to
learn and maintain for the same thing. Attributes, events and tokens work in the
same way: `disabled` turns off any control, `change` reports a new value, and
the radius of an input is `--input-radius`, to match `--button-radius`.

### The element manifest records what's public

The attributes can be read from a component's code, and the custom properties
from the token definitions. The tag and the slots need describing in a comment
on the class.

{% example "lit-design-system/part-3/01-button.ts", "docs" %}

The [custom elements manifest](https://custom-elements-manifest.open-wc.org/)
analyser turns all of this into a JSON file that lists every component's API,
with plugins to add the tokens and the values behind a type such as
`ButtonColor`. Documentation and editors can read it, and so can the build:
comparing the manifest with the last release shows whether a change has added to
the API or taken something away.

### Breaking changes

A change is breaking if a consumer has to change because of it:

- **Safe:** adding an attribute, option, slot, event or token, as long as a
  component that doesn't use it stays the same.
- **Breaking:** removing or renaming any of them, or changing a default.
- **Private:** changing anything that isn't in the public API, such as the
  template, its class names or the internal methods.

The look of a component can change without a breaking release. A new shade for
the negative colour reaches every button that uses it, which is what the names
in `color` are for.

## What's next

The next post sets up a workspace for building a component library, where each
component is developed on its own in Storybook. It covers sharing code between
components, and using stories to test how a component behaves, how it looks and
whether it's accessible.
