---
title: Observability in the micro-frontend test harness
description:
  TODO — one or two sentences. Telemetry is just another port, so the test
  harness can capture the traces, metrics and errors a micro-frontend emits and
  assert on them in Playwright to catch regressions before they ship.
date: 2026-12-01
draft: true
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
series:
  name: Hexagonal architecture for micro-frontends
  part: 4
---

**TODO: summary for skimmers.** The test harness is where everything converges:
every action, state change and request passes through a port, so the harness
sees all of it. Make telemetry a port too and end-to-end tests can assert on the
same traces, metrics and error codes that production emits.

## Everything outside the micro-frontend is a port

**TODO:** State the rule the series has been building to. The API, notifications
and messages from other micro-frontends are already behind the port.
Observability is no different: the micro-frontend shouldn't import an
OpenTelemetry SDK any more than it imports the shell's API client.

Explain the trap this avoids. If the harness adapter emits the telemetry, the
tests assert on signals that only exist in the harness. The micro-frontend has
to report through a port so that every host receives the same signals and only
decides where they go.

## A telemetry port

**TODO:** What the micro-frontend reports, in its own terms:

- **Spans** around actions, such as `submitBid`, with attributes like the
  instrument.
- **Render signals:** which elements updated and how often.
- **Metrics:** counters and histograms, such as bids submitted and their
  latency.
- **Errors** with codes, rather than free-text messages.

Telemetry is another entry in part 2's `ShellServices`, so every host has to
supply it. Tie back to part 2: `createMicroFrontend` wraps every action in a
span, including asynchronous actions such as `submitBid`, so concrete
micro-frontends get tracing without writing any. `StoreController` already only
requests an update when its slice changes, so it can report each update as a
render signal.

Code sample: `telemetry` added to `ShellServices`, the factory wrapping actions,
and the controller reporting updates.

## Two adapters for telemetry

**TODO:** The same port fulfilled twice:

- **Production shell:** the OpenTelemetry SDK, exporting to the app's collector.
- **Test harness:** an in-memory exporter that Playwright can read from the
  page.

Code sample: the harness adapter and a Playwright fixture that exposes the
recorded telemetry to tests.

## Asserting on traces

**TODO:** A spec that submits a bid and asserts the spans it produced: names,
attributes, status and the parent and child structure. A trace that changes
shape is a regression, even when the UI looks the same.

## Catching rendering regressions

**TODO:** Assert on render counts rather than milliseconds, which are noisy in
CI. For example, a price tick should update `<order-entry-price>` once and not
update `<order-entry>` at all, and selecting an instrument should update
`<order-entry>` once. Where timings matter, use generous budgets or compare
against a baseline.

## Metrics and error codes

**TODO:** The mocked backend returns a 422 or a 503 and the spec asserts the
whole chain. Order entry's `submitBid` changes from `catch {}` to
`catch (error)` so it can record the error code from the orders service. The
chain: the error code on the span, the error metric and its labels, and what the
user sees. Validating error codes in the harness keeps them stable for
dashboards and alerts.

## The cost

**TODO:** Be honest about what this adds:

- Telemetry names and attributes become a contract. Renaming a span breaks
  tests, dashboards and alerts together, which is the point but needs managing.
- Test data parity from part 3 applies to telemetry too. Signals asserted in
  tier 1 have to hold in tier 2, or only be asserted in tier 1.
- Performance assertions need care to avoid flaky tests.

## Wrapping up

**TODO:** Summarise the series: a micro-frontend defined by what it needs,
everything outside it behind a port, a base micro-frontend and factory that do
the wiring, and adapters for every host and test tier. Restate the trade-offs.
