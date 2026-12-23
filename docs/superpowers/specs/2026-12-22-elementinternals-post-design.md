# Design: Building custom form fields with `ElementInternals`

## Intent

A standalone post showing how a custom element becomes a real form field: it
submits a value, blocks an invalid submission, exposes states to style, and
follows the form when it's reset or disabled. Nothing on the blog covers this,
and design system teams run into it as soon as an input moves into a shadow
root.

## Goals

- Show why a `<select>` in a shadow root isn't part of the form outside it
- Give each part of the API one realistic job in a single example
- Leave the reader with an element that works in a plain `<form>`, with no form
  library

## Non-goals

- No Lit or other library: a plain custom element
- No explanation of where the field is used, and no links to other posts
- No building a listbox from scratch: the control inside is a native `<select>`

## Anti-goals

- Calls in the visible code to functions the post doesn't show

## Approaches

- **Customizable select of trade sizes (chosen).** A native `<select>` styled
  with `appearance: base-select`, with the sizes as a grid of buttons in its
  picker. The custom element is there to keep the markup and styles together.
- A select with an "Other" option that shows a text input for shorthand sizes.
  Drafted first, then dropped by Phil: size is part of order entry rather than a
  preference, and the extra input isn't wanted.
- A duration field, or a shop size and quantity field. Less to do with the rest
  of the blog.

## The example

```html
<form>
  <label for="size">Size</label>
  <trade-size id="size" name="size" required></trade-size>
</form>
```

- The picker offers 1m, 2m, 5m, 10m, 25m and 50m, and the form submits the
  number, such as `size=5000000`
- The select does the validating, and the element passes its result to the form
- Sizes of 25m and over set a `large` state, which the page uses to show a
  warning in a `status` element

## The post

Draft at `blog/building-custom-form-fields-with-elementinternals.md`, tagged
`posts`, `web components` and `javascript`, `draft: true`.

1. **Intro:** a select in a shadow root is cut off from the form around it
2. **A select in a shadow root:** the markup, the picker styles and the element.
   The form submits nothing for it
3. **Joining the form:** `formAssociated`, `attachInternals()`, `setFormValue()`
4. **Validating:** `setValidity()` with the select's own validity and message
5. **Styling states:** `:state(large)`, alongside `:invalid` and `:disabled`
6. **Following the form:** `formResetCallback` and `formDisabledCallback`

Customizable select isn't Baseline (checked 23 December 2026), but browsers
without it show a standard select, so the post says nothing about support.
Form-associated custom elements and `:state()` are widely available.
