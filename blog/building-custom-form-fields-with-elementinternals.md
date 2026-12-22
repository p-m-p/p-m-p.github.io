---
title: Building custom form fields with ElementInternals
description:
  Controls in a shadow root are cut off from the form around them.
  ElementInternals makes a custom element a form field of its own, which submits
  a value, blocks an invalid submission, and follows the form when it's reset or
  disabled.
date: 2026-12-22
draft: true
tags:
  - posts
  - web components
  - javascript
---

A form collects values from the fields inside it, but it can't see into a shadow
root. Move an `<input>` into a custom element's shadow root and the form stops
submitting its value, and stops checking that it's valid.

Take the preferences form in a trading app, where traders set their default
trade size. Most of them pick a common size, and the rest type their own in
shorthand, such as `2.5m` for 2,500,000. Either way, the form should submit a
number.

{% example "building-custom-form-fields-with-elementinternals/01-the-preferences-form.html" %}

## Controls in a shadow root

The `<trade-size>` element has a select for the common sizes. Choosing "Other"
shows an input for typing one in.

{% example "building-custom-form-fields-with-elementinternals/02-controls-in-a-shadow-root.js", "trade-size" %}

It works on its own, but not as part of the form. The form submits without a
size, even though the element is `required`, and the label doesn't do anything.
To the form, `<trade-size>` is no different from a `<div>`.

## Joining the form

Setting `formAssociated` on the class makes the element a form field, so it can
have a `name` and a label. [`attachInternals()`][attach-internals] returns its
[`ElementInternals`][element-internals], which is how the element talks to the
form. Whenever the size changes, the element passes it to
[`setFormValue()`][set-form-value], and the form submits it under the element's
name.

{% exampleDiff "building-custom-form-fields-with-elementinternals/02-controls-in-a-shadow-root.js", "building-custom-form-fields-with-elementinternals/03-joining-the-form.js", "trade-size" %}

Choosing `5m` now submits `size=5000000`, and typing `2.5m` submits
`size=2500000`. The value doesn't have to match what's on screen, or come from a
single control.

The label works too. As the shadow root delegates focus, activating the label
focuses the select. The label can't name the controls inside the shadow root, so
they have names of their own, and the `group` role gives the label something to
name.

## Validating the size

The form still submits when there's no size, or one the element can't read, such
as `1.5x`. [`setValidity()`][set-validity] tells the form what's wrong. It takes
the same flags as a native field's [`ValidityState`][validity-state], a message
to show, and the control to show it next to. Passing an empty object marks the
element as valid.

{% exampleDiff "building-custom-form-fields-with-elementinternals/03-joining-the-form.js", "building-custom-form-fields-with-elementinternals/04-validating.js", "trade-size" %}

The browser now blocks the submission, focuses the select or the input,
whichever is at fault, and shows the message beside it. Observing `required`
means the element is checked as soon as it's on the page, before anyone has
changed it.

## Styling its states

As a form field, the element matches `:invalid` and `:disabled` like a native
one does. It can also have states of its own, by adding them to its
[`states`][states]. This one has a `custom` state while the size is typed in.

{% exampleDiff "building-custom-form-fields-with-elementinternals/04-validating.js", "building-custom-form-fields-with-elementinternals/05-exposing-a-state.js", "trade-size" %}

The page styles it with [`:state()`][state], without needing to know what's in
the shadow root.

{% example "building-custom-form-fields-with-elementinternals/06-styling-the-states.css" %}

A class or an attribute could do the same, but those belong to whoever uses the
element, and they can change them. Only the element can change its states.

## Following the form

Resetting the form, or disabling a `<fieldset>` around the element, doesn't
reach the controls in the shadow root. The browser calls `formResetCallback` and
`formDisabledCallback` on the element instead, so it can pass the change on.

{% exampleDiff "building-custom-form-fields-with-elementinternals/05-exposing-a-state.js", "building-custom-form-fields-with-elementinternals/07-following-the-form.js", "trade-size" %}

There's also a `formStateRestoreCallback`, for filling the field back in when
someone returns to the page. The browser calls it with the value the element
last passed to `setFormValue()`, or with a separate state passed as its second
argument, such as the shorthand as it was typed.

[attach-internals]:
  https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/attachInternals
[element-internals]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals
[set-form-value]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setFormValue
[set-validity]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setValidity
[validity-state]: https://developer.mozilla.org/en-US/docs/Web/API/ValidityState
[states]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/states
[state]: https://developer.mozilla.org/en-US/docs/Web/CSS/:state
