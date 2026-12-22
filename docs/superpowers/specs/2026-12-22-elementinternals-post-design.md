# Design: Building custom form fields with `ElementInternals`

## Intent

A standalone post showing how a custom element becomes a real form field: it
submits a value, blocks an invalid submission, exposes states to style, and
follows the form when it's reset or disabled. Nothing on the blog covers this,
and design system teams run into it as soon as an input moves into a shadow
root.

## Goals

- Show why an `<input>` or `<select>` in a shadow root isn't part of the form
  outside it
- Give each part of the API one realistic job in a single example
- Leave the reader with an element that works in a plain `<form>`, with no form
  library

## Non-goals

- No Lit or other library: a plain custom element
- No order entry form, and no links to other posts
- No building a listbox from scratch: the controls inside are native
- No browser support section: form-associated custom elements and `:state()` are
  both Baseline widely available (checked 22 December 2026)

## Anti-goals

- An example a native control already handles, so the element has no reason to
  exist
- Calls in the visible code to functions the post doesn't show

## Approaches

- **Trade size select with a custom size (chosen).** Common sizes in a select,
  plus "Other" for typing one in shorthand. The form gets one number however the
  size was chosen, which no single native control does.
- A plain select of trade sizes. Simpler, but a native `<select>` already shows
  `5m` and submits `5000000`, so it doesn't need a custom element.
- A duration field (`1h 30m` submits `90`). Works, and needs no domain
  knowledge, but has less to do with the rest of the blog.
- A shop size and quantity field. Submits two values, but needs made-up stock
  data.

## The example

`<trade-size>` in a trader's preferences form, setting their default trade size.
The preferences form is our call, to keep the post away from order entry.

```html
<form>
  <label for="size">Default trade size</label>
  <trade-size id="size" name="size" required></trade-size>
</form>
```

- A native `<select>` offers 1m, 5m, 10m, 25m and Other
- Choosing Other shows a text input that takes shorthand, such as `2.5m` or
  `750k`
- Either way the form submits a plain number: `size=2500000`

## The post

Draft at `blog/building-custom-form-fields-with-elementinternals.md`, tagged
`posts`, `web components` and `javascript`, `draft: true`.

1. **Intro:** controls in a shadow root are cut off from the form around them
2. **The problem:** example 01, the select and input in a shadow root. The form
   submits nothing for them, and `required` on the element does nothing
3. **Joining the form:** diff 01 → 02. `formAssociated`, `attachInternals()` and
   `setFormValue()` submit the parsed number under the element's name
4. **Validating:** diff 02 → 03. `setValidity()` reports a missing size, or
   shorthand it can't read, with the message anchored to the control at fault
5. **Styling states:** diff 03 → 04. `:state(custom)` marks a size typed in by
   hand, alongside `:invalid` and `:disabled`, which now match the element
6. **Following the form:** diff 04 → 05. `formResetCallback` and
   `formDisabledCallback` keep the inner controls in step

## Examples

Plain JS in `examples/building-custom-form-fields-with-elementinternals/`, 01 to
05, each a complete file with a shared region. The shorthand parser is short
enough to show in the post.

## Left to the builder

- Exact copy, following the voice memories
- Naming the inner controls for screen readers: an outside `<label>` doesn't
  name a control in a shadow root, so they need their own names
- Testing in a browser before the draft is handed over: submitted value, blocked
  submission, label focus, reset and a disabled fieldset
