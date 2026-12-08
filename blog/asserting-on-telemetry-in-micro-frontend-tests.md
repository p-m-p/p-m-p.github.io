---
title: Asserting on telemetry in micro-frontend tests
description:
  Put telemetry behind the micro-frontend's port, and the same spans that trace
  it in production can be checked against performance budgets in the test
  harness, after every spec.
date: 2026-12-08
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
series:
  name: Hexagonal architecture for micro-frontends
  part: 4
social_card: asserting-on-telemetry-in-micro-frontend-tests.jpg
---

In [part 3](/blog/developing-and-testing-micro-frontends-in-isolation/) order
entry ran in Storybook, a test harness and the deployed app, with an adapter for
each. Its end-to-end specs ran in two tiers: the harness against a mocked
backend, and the deployed app against the real one.

One thing outside order entry still isn't behind the port: telemetry. In this
post we'll add it. In the deployed app, order entry's spans go to the collector
with the rest of the app's: a bid's trace is linked to the trace the backend
starts for its request and to the update that shows the bid, so load testing
shows slow rendering in order entry next to the rest of the request. In the
harness, the same spans stay in the page, and the harness checks them against
performance budgets after every spec.

## Everything outside the micro-frontend is a port

Order entry already reaches the API, notifications and the other micro-frontends
through its port. Telemetry is no different. Order entry shouldn't import an
OpenTelemetry SDK any more than it imports the shell's REST client.

It also mustn't leave telemetry to the hosts. If the harness adapter recorded
spans of its own, the harness would check signals that only exist there. Order
entry reports what it does through the port, and each host only decides where
that goes.

## A telemetry port

Telemetry joins the shell services every host supplies, and order entry's
elements also get it through the port.

{% exampleDiff "micro-frontends/part-3/micro-frontend/port.ts", "micro-frontends/part-4/micro-frontend/port.ts", "port" %}

The port describes telemetry in order entry's terms: spans with attributes, an
error code and links to other spans, and counts.

{% example "micro-frontends/part-4/micro-frontend/port.ts", "telemetry" %}

Order entry decides what's worth tracing. Tracing every action and every render
would record far more than it tells us, such as a render for every price tick,
so nothing is traced unless order entry asks for it.

`submitBid` starts a trace for the bid, with its span at the root, and makes the
request inside it. It records the instrument, and the order ID once the orders
service accepts the bid. It counts bids, and records the orders service's error
code when a bid is rejected. An accepted bid goes into the state, with its span
next to it.

{% exampleDiff "micro-frontends/part-3/order-entry/order-entry.ts", "micro-frontends/part-4/order-entry/order-entry.ts" %}

The error code comes from order entry's own `OrderError`, which order entry's
services throw when the API responds with one. Like the services, the conversion
is host code, so order entry still knows nothing about the shell's API.

Spans aren't only for actions. Rendering is where order entry spends its time in
the browser, so the update that shows a new bid gets a span too. A new
`<order-entry-bids>` element lists the bids submitted, as a trade grid would
show a new order's row. It starts a render span when a new bid arrives and ends
it once the element has rendered.

{% example "micro-frontends/part-4/order-entry/elements.ts", "bids" %}

The render span is linked to the bid's span rather than being its child. The
render happens after the bid's span has ended, in a trace of its own, and the
link ties the two together. Elements reach telemetry through `StoreController`,
next to the actions.

{% exampleDiff "micro-frontends/part-3/micro-frontend/store-controller.ts", "micro-frontends/part-4/micro-frontend/store-controller.ts" %}

In a real app, a trade grid would get the new order from the orders service over
a WebSocket instead. The service puts its trace context on the message, and the
grid's render span links to it, so the bid's trace still leads to the row that
shows it.

## Adapters for telemetry

The shell and the harness both run the port on OpenTelemetry, through a host
module like part 3's services, and only differ in where the telemetry goes. The
shell exports it to the collector with the rest of the app's.

{% exampleDiff "micro-frontends/part-3/shell-adapter/mount-order-entry.ts", "micro-frontends/part-4/shell-adapter/mount-order-entry.ts" %}

The action's span is active when the action makes its request, so the shell's
REST client sends the trace context with it. The backend starts a trace of its
own for the request and links it to the bid's, rather than joining it, as it
should for any request from a browser: a browser doesn't decide the traces in
the backend, such as whether they're sampled. In tier 2 a bid's trace is linked
to the orders service's trace and to the update that showed it. Under load
testing, a slow render is one link away from the bid that caused it, and so is
the time spent in the backend.

The harness keeps the telemetry in the page instead, for it to check.

{% example "micro-frontends/part-4/harness/shell.ts", "telemetry" %}

Storybook logs spans and counts to the actions panel. It doesn't need
OpenTelemetry at all.

<copy-to-clipboard data-url="/img/blog/asserting-on-telemetry-in-micro-frontend-tests/telemetry-port.png" class="ctc-image">
  <figure>
    <img src="/img/blog/asserting-on-telemetry-in-micro-frontend-tests/telemetry-port.png" alt="Diagram showing order entry reporting spans for actions and renders through a telemetry port. The shell runs it on OpenTelemetry and exports to a collector, for full traces in a tracing backend under load. The test harness runs it on OpenTelemetry in memory, for every spec to be checked against budgets. Storybook logs it to the actions panel">
    <figcaption>
      One telemetry port, three hosts: each decides where order entry's telemetry goes
    </figcaption>
  </figure>
</copy-to-clipboard>

## Catching performance regressions

The specs from part 3 don't change, and none of them assert on telemetry. They
check what the user sees, in either tier. Telemetry is the tier's business, so a
tier can now check what it collected once a spec has passed.

{% example "micro-frontends/part-4/e2e/tier.ts", "verify" %}

An automatic fixture runs it after every spec that passes, whichever tier it's
in.

{% example "micro-frontends/part-4/e2e/fixtures.ts", "verify" %}

The harness tier reads the spans from the page and checks each one that has a
budget. The shell tier doesn't verify anything: in tier 2 the telemetry goes to
the collector, and the place to read it is the tracing backend.

{% example "micro-frontends/part-4/e2e/harness-tier.ts", "verify" %}

The budgets are keyed by span name.

{% example "micro-frontends/part-4/e2e/budgets.ts" %}

Every spec that submits a bid now checks the bid against its budget, and the
update that shows it when it's accepted, and so will any spec added later,
without a line of telemetry in it. The budgets are generous on purpose.
Durations in CI vary from run to run, and the backend is mocked, so the budgets
aren't a measure of how fast order entry is for a user. They catch the change
that makes a render ten times slower, not ten per cent slower.

The budgets don't replace load testing the deployed app: they make sure a major
regression fails the build before it gets there.

## Metrics and error codes

Order entry's unit tests cover the error codes. With the shell's REST client
stubbed, they assert the whole chain: the error code on the span, the count with
its code, and the notification the user sees.

{% example "micro-frontends/part-4/order-entry/order-entry.test.ts", "error-codes" %}

Dashboards and alerts are built on these codes, and so is support. When a user
reports a bid that failed, the bid's trace and the orders service's trace linked
to it show where it went from order entry to the orders service, and the error
code says why, without anyone reproducing it. That makes it quick for an AI
agent to diagnose too: it can query the traces for a code and follow the links
to the service that returned it. Asserting the codes in the tests keeps them
stable, so a change to order entry's error handling can't quietly break an alert
or a diagnosis.

## The cost

Telemetry behind a port isn't free:

- **Names become a contract.** Span names, attributes, counts and error codes
  are what dashboards, alerts and support are built on. Renaming one breaks the
  tests, the dashboards, the alerts and the support processes together. That's
  the point, but it needs managing like any other API.
- **Budgets are only checked in tier 1.** The specs run against a mocked
  backend, so they say nothing about the deployed app's speed. In tier 2 the
  telemetry is read in the tracing backend rather than checked, and that's where
  a request that stops carrying the trace context shows up, as traces in the
  backend with no link to the bid.
- **Timing assertions need care.** Budgets that are too tight make flaky tests,
  and budgets that are too loose catch nothing.

## Wrapping up

Over four parts, order entry went from a component that imported the shell to a
micro-frontend defined by what it needs. Everything outside it is behind a port:
the API, the shell's notifications and messages, and now telemetry. A base
micro-frontend and a factory do the wiring, so order entry only supplies its
state, actions and elements. Each host supplies an adapter: the shell, the test
harness and Storybook.

In return for an adapter per host, order entry runs the same code everywhere.
Its stories and tests can't drift from its behaviour, and the harness sees
everything it does, down to the spans it reports in production. A regression in
what users see, how fast order entry renders or the error codes support relies
on fails the build before it's deployed, and once it is, a bid can be followed
from the click to the orders service.
