# Design: Cleaning up after web components with `using` and `DisposableStack`

## Intent

A standalone post showing how explicit resource management (`using`,
`DisposableStack`) replaces a `disconnectedCallback` that mirrors
`connectedCallback` line by line. It's one of a set of standalone posts on newer
platform features, not a series, and doesn't reference earlier posts.

## Goals

- Show each cleanup registered where its resource is set up, so none can be
  forgotten
- Cover `use()`, `adopt()` and `defer()` with one realistic resource each
- Show `using` with `stack.move()`, so a setup step that throws partway cleans
  up what was already set up

## Non-goals

- No Lit or other library: a plain custom element
- No links to the micro-frontends series or other posts
- No example for async cleanup; `await using` and `AsyncDisposableStack` get a
  sentence or two
- No version table: browser support is two sentences linking to MDN

## Anti-goals

- Contrived resources (an interval for its own sake, a `ResizeObserver` that
  container queries would replace)
- Config, polyfill or TypeScript setup in the post text

## Approaches

- **Standalone `<price-ticker>` element (chosen).** Self-contained, puts web
  components at the centre, and needs no context from other posts.
- Refactoring Part 4 of the micro-frontends series. Real "before" code, but
  needs the series as context and its cleanup lives in a micro-frontend
  definition, not a custom element.
- A follow-up series of platform features in the micro-frontend. Dropped in
  favour of separate posts.

## The example

`<price-ticker instrument="VOD.L">` shows an instrument's latest price. When it
connects it sets up three resources, one per stack method:

- **Price subscription:** `prices.subscribe(instrumentId, onTick)`. Returns an
  unsubscribe function in 01, and a disposable (`[Symbol.dispose]`) from 03, so
  the stack can `use()` it
- **Connection listener:** listens on `window` for `offline` and `online`, to
  show the price as stale while the connection is down. The listener takes an
  `AbortController`'s signal, and the stack `adopt()`s the controller, aborting
  it on dispose. Listeners on `window` and `document` are the classic thing to
  forget, because removing the element doesn't remove them
- **Pending frame:** ticks can arrive faster than the screen updates, so the
  ticker keeps the latest tick and renders it with `requestAnimationFrame`, at
  most once a frame. The stack `defer()`s cancelling a pending frame, so it
  doesn't render into a removed element

Changed from the conversation: the second resource was a `visibilitychange`
listener that unsubscribed while the page was hidden. That gives the
subscription a shorter lifetime than the connection, so it can't be `use()`d by
the connection's stack without extra bookkeeping. The `offline` listener keeps
the same lesson with a subscription that lives as long as the connection.

## The post

Draft at `blog/cleaning-up-after-web-components-with-using-and-disposablestack.md`,
tagged `posts` and `javascript`, `draft: true`.

1. **Intro:** custom elements that connect to things have to let go of them when
   removed; the usual `disconnectedCallback` mirrors setup and is easy to get
   wrong
2. **The problem:** example 01, the ticker with fields for each resource and a
   mirrored `disconnectedCallback`
3. **`DisposableStack`:** diff 01 → 02. Each step registers its cleanup as it's
   set up, with `adopt()` and `defer()`. Disposal runs in reverse order. A stack
   is disposed once, so each connection gets a new one
4. **Disposable resources:** diff 02 → 03. `subscribe()` returns an object with
   `[Symbol.dispose]`, so the element `use()`s it
5. **`using`:** diff 03 → 04. `connectedCallback` builds the stack with `using`
   and keeps it with `stack.move()`; if a step throws, everything set up so far
   is disposed
6. **Async cleanup:** a sentence or two on `await using` and
   `AsyncDisposableStack`
7. **Browser support:** two sentences, linking to MDN

## Examples

Plain JS in
`examples/cleaning-up-after-web-components-with-using-and-disposablestack/`,
01 to 04, each a complete file with a shared region, stubs for `prices` and the
render outside the region. Linted by Oxlint and formatted by Oxfmt.

## Left to the builder

- Exact copy, following the voice memories
- Stub shapes outside the regions
- Whether Oxlint parses `using`; if not, ignore the files with a comment, as for
  the TypeScript entry points samples
