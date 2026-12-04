---
title: Developing and testing micro-frontends in isolation
description:
  TODO — one or two sentences. The same micro-frontend runs in a production
  shell, Storybook and a test harness, and the pattern extends to end-to-end
  tests, with one cost worth knowing about.
date: 2026-11-11
draft: true
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
series:
  name: Hexagonal architecture for micro-frontends
  part: 3
---

**TODO: summary for skimmers.** The payoff of parts 1 and 2: one micro-frontend,
three adapters, two test tiers. Then the honest part: the pattern makes swapping
adapters free, but it doesn't keep the data behind them consistent.

## Storybook without a backend

**TODO:** The Storybook adapter calls `createMicroFrontend` from part 2 with
fake services and shell services: no API, no shell, no network. Order entry's
own logic still runs, so stories exercise real behaviour. Stories to show:

- **A bid mid-submission:** `initialState: { isSubmitting: true }`.
- **A rejected bid:** `orders.submitBid` rejects, and the micro-frontend's own
  error handling shows the error notification.
- **A ticking price:** a fake `prices` service that emits on a timer.

Code sample: a small helper that mounts a micro-frontend in a story, and two or
three stories.

## The production shell

**TODO:** The shell loads order entry with Module Federation and calls the
`mountOrderEntry` adapter from part 2. Keep Module Federation detail light and
link out. Code sample: the remote's exposed module and the shell calling it.
Pull the orders and prices services into a module of their own, built on the
shell's REST API client, so the harness can reuse them.

## The test harness

**TODO:** The harness uses the same REST services as the shell, pointed at a
mocked backend with deterministic data, so tier 1 exercises the real service
code. The shell services are fakes that tests can drive and inspect: they record
notifications and let a test publish `instrument-selected`. Code sample: the
harness adapter and how the page exposes the fake shell services to Playwright.

## Testing in two tiers

**TODO:** Explain the two tiers and what each one proves:

- **Tier 1:** order entry in the test harness, with the harness adapter and a
  mocked backend. Fast and deterministic.
- **Tier 2:** order entry inside the deployed shell, against real services.

Between the tiers the services are mostly the same code. The difference is the
backend behind them and the shell services around them.

<copy-to-clipboard data-url="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-port.png" class="ctc-image">
  <figure>
    <img src="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-port.png" alt="Diagram showing one end-to-end spec using a test port with mount and setup functions, fulfilled by a tier 1 harness adapter with seeded mocks and a tier 2 shell adapter using the deployed shell">
    <figcaption>
      One spec, two tiers: each tier is an adapter behind the test port
    </figcaption>
  </figure>
</copy-to-clipboard>

## The cost: keeping test data in step

**TODO:** The pain point. The same specs run in both tiers, so their assertions
must hold against mocked and live data. Order entry examples:

- **Live prices:** tier 1 can assert the exact price shown, but tier 2 can't,
  because the price keeps changing. The spec can only assert that a price
  appears.
- **A rejected bid:** a bid over the quantity limit gets a 422. The mock and the
  real environment must agree on the limit, or the same spec passes in one tier
  and fails in the other.

Two ways to keep them in step:

- **Configuration-driven data:** the same definitions seed the mocks and set up
  the deployed environment.
- **Matching data:** mocks kept in line with the environment by hand, which
  drifts.

Make the point clearly: ports make swapping adapters free, but they don't make
the data behind each adapter consistent.

## Applying the pattern to tests

**TODO:** The direction being explored, presented honestly as work in progress.
A test port that specs are written against:

- **`mount`** extends a Playwright test fixture, in a style similar to
  Storybook's Component Story Format. Tier 1 mounts order entry in the harness;
  tier 2 signs in to the deployed shell and drags order entry into the
  workspace.
- **Setup functions** describe the starting state, such as
  `selectInstrument("BARC.L")`. Tier 1 publishes the message through the fake
  shell services; tier 2 selects the instrument in another micro-frontend.
- **Assertions** come from the same configuration the setup used, such as the
  quantity limit.

Code sample: a spec using `mount` and a setup function, then the two tier
implementations side by side.

## What's next

**TODO:** Restate the trade-offs, including test data parity and the extra
indirection. Point to part 4: the test harness is where everything converges,
and with telemetry behind a port too, tests can assert on traces, metrics and
error codes.
