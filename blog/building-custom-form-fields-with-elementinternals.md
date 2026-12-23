---
title: Building custom form fields with ElementInternals
description:
  A select in a shadow root is cut off from the form around it. ElementInternals
  makes a custom element a form field of its own, which submits a value, blocks
  an invalid submission, and follows the form when it's reset or disabled.
date: 2026-12-22
draft: true
tags:
  - posts
  - web components
  - javascript
---

A form can't see the fields in a custom element's shadow root, so it doesn't
submit their values or check that they're valid.

Take a field for choosing the size of a trade. It's a custom element, so that it
looks and works the same wherever it's used.

{% example "building-custom-form-fields-with-elementinternals/01-the-form.html" %}

## A select in a shadow root

The `<trade-size>` element has a native `<select>` in its shadow root. The
`<button>` replaces the default content of the closed select, and
[`<selectedcontent>`][selectedcontent] shows the chosen size inside it.

{% example "building-custom-form-fields-with-elementinternals/02-a-select-in-a-shadow-root.js", "markup" %}

Setting `appearance` to `base-select` lets CSS style the whole select, including
the options in its [picker][picker]. Here the sizes are laid out as a grid of
buttons.

{% example "building-custom-form-fields-with-elementinternals/02-a-select-in-a-shadow-root.js", "styles" %}

The element puts the two together.

{% example "building-custom-form-fields-with-elementinternals/02-a-select-in-a-shadow-root.js", "trade-size" %}

It works on its own, but not as part of the form. The form submits without a
size, even though the element is `required`, and activating the label doesn't
focus the select.

## Joining the form

Setting `formAssociated` on the element class makes it a form field, so it can
have a `name` and a label. [`attachInternals()`][attach-internals] returns its
[`ElementInternals`][element-internals], which is how the element talks to the
form. Whenever the size changes, the element passes it to
[`setFormValue()`][set-form-value], and the form submits it under the element's
name.

{% exampleDiff "building-custom-form-fields-with-elementinternals/02-a-select-in-a-shadow-root.js", "building-custom-form-fields-with-elementinternals/03-joining-the-form.js", "trade-size" %}

Choosing `5m` now submits `size=5000000`.

The label works too. As the shadow root delegates focus, activating the label
focuses the select. The label only names the element itself, so the element
passes its [`labels`][labels] on to the select.

## Validating the size

The form still submits when there's no size. [`setValidity()`][set-validity]
tells the form what's wrong. It takes the same flags as a native field's
[`ValidityState`][validity-state], a message to show, and the control to show it
next to. The select has all of these already, so the element passes on its
`required` attribute and hands the result to the form.

{% exampleDiff "building-custom-form-fields-with-elementinternals/03-joining-the-form.js", "building-custom-form-fields-with-elementinternals/04-validating.js", "trade-size" %}

The browser now blocks the submission, focuses the select, and shows its message
beside it. Observing `required` means the element is checked as soon as it's on
the page, before anyone has chosen a size.

## Styling its states

As a form field, the element matches `:invalid` and `:disabled` like a native
one does. It can also have states of its own, by adding them to its
[`states`][states]. A large trade is worth a second look before it's submitted,
so this one has a `large` state for sizes of `25m` and over.

{% exampleDiff "building-custom-form-fields-with-elementinternals/04-validating.js", "building-custom-form-fields-with-elementinternals/05-exposing-a-state.js", "trade-size" %}

The page has a warning for large trades, with the `status` role so that it's
announced when it appears.

{% exampleDiff "building-custom-form-fields-with-elementinternals/01-the-form.html", "building-custom-form-fields-with-elementinternals/06-warning-about-a-large-trade.html" %}

It shows the warning by matching the state with [`:state()`][state]. It doesn't
need to know which sizes count as large, or what's in the shadow root.

{% example "building-custom-form-fields-with-elementinternals/07-styling-the-states.css" %}

A class or an attribute could do the same, but those belong to whoever uses the
element, and they can change them. Only the element can change its states.

## Following the form

Resetting the form, or disabling a `<fieldset>` around the element, doesn't
reach the select in the shadow root. The browser calls `formResetCallback` and
`formDisabledCallback` on the element instead, so it can pass the change on.

{% exampleDiff "building-custom-form-fields-with-elementinternals/05-exposing-a-state.js", "building-custom-form-fields-with-elementinternals/08-following-the-form.js", "trade-size" %}

There's also a `formStateRestoreCallback`, for filling the field back in when
someone returns to the page. The browser calls it with the value the element
last passed to `setFormValue()`.

[selectedcontent]:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/selectedcontent
[picker]:
  https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::picker
[attach-internals]:
  https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/attachInternals
[element-internals]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals
[labels]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/labels
[set-form-value]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setFormValue
[set-validity]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setValidity
[validity-state]: https://developer.mozilla.org/en-US/docs/Web/API/ValidityState
[states]:
  https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/states
[state]: https://developer.mozilla.org/en-US/docs/Web/CSS/:state
