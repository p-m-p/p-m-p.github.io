# Part 4: Asserting on telemetry in micro-frontend tests

Design for the last post in the "Hexagonal architecture for micro-frontends"
series, `blog/asserting-on-telemetry-in-micro-frontend-tests.md`, and its code
in `examples/micro-frontends/part-4`. Refines the part 4 section of
`2026-11-11-hexagonal-micro-frontends-series-design.md`.

## Intent

Telemetry is the last thing outside order entry to go behind the port. Once it
does:

- **Tier 2 (deployed app):** the shell's adapter exports spans to the collector
  as usual. A bid's trace starts at order entry's action and is linked to the
  backend's trace for its request and to the renders it caused, so load testing
  surfaces slow rendering in order entry next to the rest of the request.
- **Tier 1 (harness):** the same spans are collected in the page, and specs
  assert them against budgets to catch major performance regressions before
  anything is deployed.

## Goals

- Order entry reports spans through a telemetry interface on the port and never
  imports OpenTelemetry.
- Spans aren't tied to actions: another micro-frontend, like a trade grid,
  showing the new order can have a span. Price ticks aren't traced, as a span
  per tick costs more to record than it's worth.
- The harness runs the same telemetry machinery as the app, as part 3's harness
  runs the same services, and only the export differs.
- Keep the skeleton's structure, with performance as one section: the port, the
  adapters, traces, performance, metrics and error codes, the cost, and the
  series wrap-up.

## Non-goals and anti-goals

- No assertions on telemetry in tier 2. Its spans go to the collector and are
  read in the tracing backend, under load or otherwise.
- No tight timing budgets. A budget that fails on a slow CI run is worse than
  none; budgets catch "many times slower", not "a bit slower".
- No heavy OpenTelemetry detail. The post stays about architecture and names
  OpenTelemetry concepts, such as traces and linked spans, only where they
  explain a decision. No exporters, context managers or SDK setup in the prose,
  and the shared telemetry module is shown briefly or not at all.

## Approaches

- **A. Order entry's own telemetry interface (picked).** A `telemetry` entry in
  `ShellServices` with `startSpan`. Each host maps it onto what it uses. Matches
  notifications and messages in parts 2 and 3 and keeps the rule that order
  entry never imports OpenTelemetry. Costs a little mapping code and our own
  linking.
- **B. `@opentelemetry/api` as the port.** Less code and built-in context, but
  order entry depends on OpenTelemetry's types, which breaks the rule the series
  builds to. Rejected.

## Decided by Phil

- Performance budgets are one section, alongside traces, metrics and error
  codes.
- Spans are a separate interface on the port, not tied to actions.
- Render spans are linked to the spans that caused them, not parented.
- The backend's spans aren't children of the action's span: the backend starts
  its own trace for the request and links it to the action's.
- Approach A.
- Tier 2 sends spans to the collector for full end-to-end tracing; tier 1
  collects spans in the harness and asserts them against budgets.

## Design (Claude's calls, open to override)

### The port

```ts
telemetry: {
  startSpan(name: string, options?: { attributes?: Attributes; links?: Span[] }): Span;
  count(name: string, attributes?: Attributes): void;
}
interface Span {
  setAttribute(key: string, value: string | number): void;
  error(code: string): void;
  end(): void;
}
```

`count` covers the skeleton's metrics section (bids submitted, bids rejected by
error code) with the smallest addition.

### Spans order entry gets for free

- `createMicroFrontend` wraps every action in a span (`order-entry.submitBid`),
  awaiting asynchronous actions and recording an error on a throw.
- An action's `setState` carries its span. The store passes the span that caused
  a change to its listeners.
- `StoreController` starts a render span, for changes that have a causing span,
  (`order-entry.render`, with the element's tag as an attribute) when its slice
  changes, and ends it at `updateComplete`. A render span is linked to the spans
  that caused it rather than being their child: Lit batches changes into one
  update, so one render can have several causes, and a render can outlast the
  action that caused it. A price tick from `connect` has no causing span, so it
  isn't traced.
- Order entry's own code can call `startSpan` directly; the post doesn't need an
  example beyond mentioning it.

### Adapters

- **Shared telemetry module (host code):** maps the port onto the OpenTelemetry
  SDK, like part 3's `orderEntryServices` on the REST client. It makes spans
  active so the shell's REST client sends `traceparent`, which is what links the
  UI spans to the backend's.
- **Shell adapter:** the module with the OTLP exporter to the collector.
- **Harness adapter:** the same module with an in-memory exporter, exposed on
  the page as `harness.spans()`. Because it's the same machinery, the mocked
  backend also receives `traceparent`.
- **Storybook:** logs spans and counts to the actions panel. No OpenTelemetry.

### Tests

- Telemetry specs run in the harness project only. A `spans` fixture reads
  `harness.spans()`. The part 3 bid submission specs stay tier-agnostic.
- **Traces:** submitting a bid produces `order-entry.submitBid` with the
  instrument attribute, OK status, a render span linked to it, and a request to
  the mocked backend carrying the bid's trace context for the backend to link
  to.
- **Performance:** budgets in one object keyed by span name, generous (for
  example 500 ms for `submitBid` with the mocked backend, 50 ms per render).
  Render counts next to them: a bid produces a render span for `<order-entry>`
  and none for `<order-entry-price>`, even while prices tick.
- **Metrics and error codes:** the mocked backend's 422 and a 503 (from an
  instrument in the mock data that the backend treats as unavailable). The spec
  asserts the error code on the span, the count with its code, and the
  notification the user sees. `submitBid` changes from `catch {}` to
  `catch (error)` to read the code, and the shell's REST client throws an error
  carrying the status and the response's error code (backwards compatible with
  parts 1 to 3).

### Post

Keeps the skeleton's sections. "Catching rendering regressions" becomes
"Catching performance regressions", covering budgets and render counts. The
two-adapters section carries the tier 2 story: the collector, full traces,
finding slow rendering under load. The cost section adds that timings are only
asserted in tier 1, against a mocked backend, so budgets guard against
regressions and say nothing about real-world speed. The part 3 outline's "test
data parity" line is reworded to match part 3's setup functions. A diagram of
the telemetry port with the shell, harness and Storybook adapters.

## Left to the builder

- Exact span and attribute names, and budget values once measured locally.
- How the shared module keeps the active span across `await` in the browser.
- How an action's `setState` knows its span, given `definition.actions(runtime)`
  builds the actions once: a runtime per call, or the factory passing the span
  alongside. Concurrent actions mustn't share a span.
- Whether `count` stays if the metrics section reads thin.
