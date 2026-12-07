---
title: Asserting on telemetry in micro-frontend tests
description:
  Put telemetry behind the micro-frontend's port, and the same spans that trace
  it in production can be asserted in the test harness, against performance
  budgets and error codes.
date: 2026-12-06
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

In [part 3](/blog/developing-and-testing-micro-frontends-in-isolation/) order
entry ran in Storybook, a test harness and the deployed app, with an adapter for
each. Its end-to-end specs ran in two tiers: the harness against a mocked
backend, and the deployed app against the real one.

One thing outside order entry still isn't behind the port: telemetry. In this
post we'll add it. In the deployed app, order entry's spans go to the collector
with the rest of the app's: a bid's trace is linked to the trace the backend
starts for its request and to the renders it caused, so load testing shows slow
rendering in order entry next to the rest of the request. In the harness, the
same spans stay in the page, and the specs assert them against performance
budgets and error codes.

## Everything outside the micro-frontend is a port

Order entry already reaches the API, notifications and the other micro-frontends
through its port. Telemetry is no different. Order entry shouldn't import an
OpenTelemetry SDK any more than it imports the shell's REST client.

It also mustn't leave telemetry to the hosts. If the harness adapter recorded
spans of its own, the specs would assert on signals that only exist in the
harness. Order entry reports what it does through the port, and each host only
decides where that goes.

## A telemetry port

Telemetry joins the shell services every host supplies. Order entry's elements
also get it through the port, and the store tells its subscribers which span
caused each change.

{% exampleDiff "micro-frontends/part-3/micro-frontend/port.ts", "micro-frontends/part-4/micro-frontend/port.ts", "port" %}

The port describes telemetry in order entry's terms: spans with attributes, an
error code and links to other spans, and counts.

{% example "micro-frontends/part-4/micro-frontend/port.ts", "telemetry" %}

Spans are separate from actions, because not everything worth timing is an
action. Another micro-frontend, like a trade grid, showing the new order isn't
one, but it's worth a span. Order entry gets the two kinds of span it needs most
without writing any tracing itself.

`createMicroFrontend` starts a trace for every action, with the action's span at
its root. Each call gets its own runtime, with a `setState` that passes the
call's span to the store, so two bids in flight at once don't share a span.

{% example "micro-frontends/part-4/micro-frontend/create.ts", "trace-actions" %}

`StoreController` from part 2 already only updates an element when its slice of
the state changes. When the change has a span behind it, the controller starts a
render span, in a trace of its own, when it requests an update and ends it once
the element has rendered. The render span is linked to the span that caused the
change rather than being its child: Lit batches changes into one update, so one
render can have several causes, and a render can outlast the action that caused
it. A price tick has no span behind it, so it isn't traced: a span for every
tick would cost far more to record than it tells us.

{% exampleDiff "micro-frontends/part-3/micro-frontend/store-controller.ts", "micro-frontends/part-4/micro-frontend/store-controller.ts" %}

Order entry only adds what it knows. `submitBid` records the instrument, counts
bids, and records the orders service's error code when a bid is rejected.

{% exampleDiff "micro-frontends/part-3/order-entry/order-entry.ts", "micro-frontends/part-4/order-entry/order-entry.ts" %}

The error code comes from order entry's own `OrderError`, which order entry's
services throw when the API responds with one. Like the services, the conversion
is host code, so order entry still knows nothing about the shell's API.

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
to the orders service's trace and to the renders it caused. Under load testing,
a slow render is one link away from the bid that caused it, and so is the time
spent in the backend.

The harness keeps the telemetry in the page instead, for the specs to read.

{% example "micro-frontends/part-4/harness/shell.ts", "telemetry" %}

Storybook logs spans and counts to the actions panel. It doesn't need
OpenTelemetry at all.

<copy-to-clipboard data-url="/img/blog/asserting-on-telemetry-in-micro-frontend-tests/telemetry-port.png" class="ctc-image">
  <figure>
    <img src="/img/blog/asserting-on-telemetry-in-micro-frontend-tests/telemetry-port.png" alt="Diagram showing order entry reporting spans for actions and renders through a telemetry port. The shell runs it on OpenTelemetry and exports to a collector, for full traces in a tracing backend under load. The test harness runs it on OpenTelemetry in memory, for Playwright specs to assert traces, budgets and error codes. Storybook logs it to the actions panel">
    <figcaption>
      One telemetry port, three hosts: each decides where order entry's telemetry goes
    </figcaption>
  </figure>
</copy-to-clipboard>

The telemetry specs run in the harness only. Their fixtures give them the
harness's setup and a `telemetry` fixture that reads the spans and counts from
the page. In tier 2 the telemetry goes to the collector, and the place to read
it is the tracing backend.

{% example "micro-frontends/part-4/e2e/telemetry-fixtures.ts" %}

## Asserting on traces

A spec can now check the shape of the trace a bid produces, as well as what the
user sees. The `submitBid` span has the instrument from setup and no error, the
form's render span is linked to it, and the request to the mocked backend
carries the trace context the backend links to.

{% example "micro-frontends/part-4/e2e/order-entry.telemetry.e2e.ts", "tracing" %}

A trace that changes shape is a regression, even when the page looks the same.
If a refactor stops a request carrying the trace context, the traces in the
backend lose their link to the bid, and this spec fails first.

## Catching performance regressions

With the spans in the page, a spec can assert their durations against budgets.

{% example "micro-frontends/part-4/e2e/budgets.ts" %}

The budgets are generous on purpose. Durations in CI vary from run to run, and
the backend is mocked, so the budgets aren't a measure of how fast order entry
is for a user. They catch the change that makes a render ten times slower, not
ten per cent slower.

Render spans can also be counted, which is exact, so it isn't flaky the way
timings are. A bid should render the form, and not the price element, even while
prices tick.

{% example "micro-frontends/part-4/e2e/order-entry.telemetry.e2e.ts", "performance" %}

Budgets catch a slow render, and counts catch a render that shouldn't happen at
all. Neither replaces load testing the deployed app: they make sure a major
regression fails the build before it gets there.

## Metrics and error codes

The mocked backend returns a 422 for a bid over the quantity limit, as in part
3, and now a 503 for an instrument whose orders service is unavailable.

{% exampleDiff "micro-frontends/part-3/e2e/mock-backend.ts", "micro-frontends/part-4/e2e/mock-backend.ts" %}

The specs assert the whole chain: the error code on the span, the count with its
code, and the notification the user sees.

{% example "micro-frontends/part-4/e2e/order-entry.telemetry.e2e.ts", "error-codes" %}

Dashboards and alerts are built on these codes, and so is support. When a user
reports a bid that failed, the bid's trace and the orders service's trace linked
to it show where it went from order entry to the orders service, and the error
code says why, without anyone reproducing it. That makes it quick for an AI
agent to diagnose too: it can query the traces for a code and follow the links
to the service that returned it. Asserting the codes in the harness keeps them
stable, so a change to order entry's error handling can't quietly break an alert
or a diagnosis.

## The cost

Telemetry behind a port isn't free:

- **Names become a contract.** Span names, attributes, counts and error codes
  are what dashboards, alerts and support are built on. Renaming one breaks the
  tests, the dashboards, the alerts and the support processes together. That's
  the point, but it needs managing like any other API.
- **The telemetry is only asserted in tier 1.** The specs run against a mocked
  backend, so they say nothing about the deployed app's speed. In tier 2 the
  telemetry is read in the tracing backend rather than asserted.
- **Timing assertions need care.** Budgets that are too tight make flaky tests,
  and budgets that are too loose catch nothing. Counts are the more reliable
  check, where they apply.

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
