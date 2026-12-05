---
title: Developing and testing micro-frontends in isolation
description:
  With order entry defined once, Storybook and a test harness only need adapters
  of their own, and a test port runs the same end-to-end specs against the
  harness and the deployed shell, as long as the test data behind them agrees.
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

In [part 2](/blog/building-a-base-micro-frontend-with-ports-and-adapters/) we
moved order entry's behaviour out of the shell adapter and into the
micro-frontend, so an adapter only has to supply the services order entry needs.
The shell adapter turns the shell's REST API into those services. Storybook and
the test harness can supply their own.

In this post we'll write those two adapters. Storybook gets services that never
touch a network, and the test harness gets the shell's services pointed at a
mocked backend. Then we'll apply the same pattern to end-to-end tests, with a
test port that lets one set of specs run against the harness and the deployed
shell, and look at the cost that comes with it: keeping the test data behind
each tier in step.

## Storybook without a backend

A story renders order entry with `createMicroFrontend` from part 2, the same
factory the shell adapter uses. A small helper supplies the shell services,
which log to Storybook's actions panel, and takes the services and initial state
from the story.

{% example "micro-frontends/part-3/storybook/render.ts" %}

Storybook removes the previous story's element when it renders the next one, but
it can't stop that story's subscriptions, so the helper cleans them up first.

Each story then supplies the services for the state it shows.

{% example "micro-frontends/part-3/storybook/order-entry.stories.ts" %}

There's no API, shell or network involved, but order entry's own logic still
runs. `Submitting` starts order entry with a bid in flight, so the submit button
is disabled. In `RejectedBid` the orders service rejects every bid, and order
entry's own error handling sends the error notification, which shows up in the
actions panel. `TickingPrice` streams a new price every half a second, which is
useful when working on the price element in isolation.

A story can't drift from the real behaviour, because it doesn't have a copy of
it. If `submitBid` changes, the stories change with it.

## Sharing services between hosts

The test harness should exercise as much of the real code as it can, including
the services that call the backend. In part 2 those services lived in the shell
adapter, so the first step is to move them into a module of their own.

{% exampleDiff "micro-frontends/part-2/shell-adapter/mount-order-entry.ts", "micro-frontends/part-3/shell-adapter/mount-order-entry.ts" %}

The services take the REST client as an argument, so a host can give them a
client for whichever backend it uses.

{% example "micro-frontends/part-3/services/order-entry-services.ts" %}

## The test harness

The harness is a page that runs order entry on its own, with a mocked backend
and fake shell services. The mocked backend is a REST client with the same
interface as the shell's, and it answers from a set of test data. It sends a
price for each instrument and rejects a bid over the quantity limit with a 422,
like the real orders service.

{% example "micro-frontends/part-3/harness/backend.ts" %}

The harness adapter is the shell adapter with the backend and the shell services
swapped.

{% exampleDiff "micro-frontends/part-3/shell-adapter/mount-order-entry.ts", "micro-frontends/part-3/harness/mount-order-entry.ts" %}

The services between the two adapters are the same code, so a test against the
harness exercises the code that the shell runs. The difference is the backend
behind them and the shell services around them.

The fake shell services are there for tests to drive and inspect. They add
notifications to a list in the page, where a test can find them, and the page
lets a test publish a message as another micro-frontend would.

{% example "micro-frontends/part-3/harness/main.ts" %}

## Two tiers of end-to-end tests

With a harness and a shell to run order entry in, end-to-end tests can run in
two tiers:

- **Tier 1:** order entry in the test harness, with the mocked backend. It's
  fast and deterministic, so it runs on every change.
- **Tier 2:** order entry inside the deployed shell, against the real services.
  It's slower and depends on an environment, so it runs after a deployment.

Both tiers test the same behaviour, so they should share the same specs. That's
the same problem order entry had with its hosts, and it has the same solution: a
port for the specs to use, with an adapter for each tier.

<copy-to-clipboard data-url="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-port.png" class="ctc-image">
  <figure>
    <img src="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-port.png" alt="Diagram showing one end-to-end spec using a test port with mount and setup functions, fulfilled by a tier 1 harness adapter with seeded mocks and a tier 2 shell adapter using the deployed shell">
    <figcaption>
      One spec, two tiers: each tier is an adapter behind the test port
    </figcaption>
  </figure>
</copy-to-clipboard>

The test port describes what a spec needs from order entry. It mounts order
entry, sets up the state a spec starts from and finds the notifications the user
sees.

{% example "micro-frontends/part-3/e2e/port.ts" %}

A spec uses the port through a Playwright fixture, and finds order entry's form
by its labels and roles, which are the same in both tiers.

{% example "micro-frontends/part-3/e2e/order-entry.e2e.ts" %}

Each tier has a driver that implements the port. In the harness, mounting opens
the harness page, and selecting an instrument publishes the message through the
fake shell services. In the shell, mounting drags order entry into the
workspace, and selecting an instrument clicks it in the instrument list, another
micro-frontend.

{% example "micro-frontends/part-3/e2e/harness-driver.ts" %}

{% example "micro-frontends/part-3/e2e/shell-driver.ts" %}

The fixture picks the driver for the tier. Each tier is a Playwright project
that sets the `tier` option and the URL to test against, so the harness project
runs on every change and the shell project runs against a deployed environment.

{% example "micro-frontends/part-3/e2e/fixtures.ts" %}

## Keeping test data in step

The same specs run in both tiers, so their assertions have to hold against the
mocked backend and the real one. Ports make it free to swap the backend behind
order entry, but they don't make the data behind each backend agree.

Prices show the problem. The harness streams a fixed price, so a spec could
expect order entry to show 101. In the shell the price keeps changing, so the
shared spec can only expect that a price appears. An assertion that only holds
in tier 1 belongs in a tier 1 spec, not a shared one.

Rules are harder, because both tiers have to agree on them. A bid over the
quantity limit gets a 422 from the orders service. If the limit in the mocked
backend is different from the environment's, the same spec passes in one tier
and fails in the other. Mocks kept in line with an environment by hand drift as
soon as someone changes either one.

Instead, define the test data once.

{% example "micro-frontends/part-3/test-data.ts" %}

The mocked backend reads its prices and quantity limit from it, the deployment
sets up the environment from it, and the spec reads the limit from it to submit
a bid just over it. A change to the limit is one change, and it applies to the
mocks, the environment and the assertion together. The test data becomes a
contract between the tiers, so changing the environment outside of it breaks
tier 2, which is what you want to find out.

## What's next

Order entry now runs in three hosts with an adapter for each, and its end-to-end
specs run in two tiers with a driver for each. The trade-off is more
indirection: a port and an adapter for every host, a driver for every tier, and
test data that both tiers depend on.

The test harness is also where everything converges. Every action, state change
and request goes through a port, so the harness sees everything. In part 4 we'll
put telemetry behind a port too, so the tests can assert on the same traces,
metrics and error codes that production emits.
