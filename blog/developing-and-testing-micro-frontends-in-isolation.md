---
title: Developing and testing micro-frontends in isolation
description:
  With order entry defined once, Storybook and a test harness only need adapters
  of their own, and the same end-to-end specs run against the harness and the
  deployed app, with setup functions that let each tier use its own data.
date: 2026-12-06
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
series:
  name: Hexagonal architecture for micro-frontends
  part: 3
social_card: developing-and-testing-micro-frontends-in-isolation.jpg
---

In [part 2](/blog/building-a-base-micro-frontend-with-ports-and-adapters/) we
moved order entry's behaviour out of the shell adapter and into the
micro-frontend, so an adapter only has to supply the services order entry needs.
The shell adapter turns the shell's REST API into those services. Storybook and
the test harness can supply their own.

In this post we'll write those two adapters. Storybook gets services that never
touch a network, and the test harness runs the app's services against a mocked
backend. Then we'll write end-to-end specs that run against both the harness and
the deployed app, with setup functions that let each tier use its own test data,
and look at what that costs.

## Storybook without a backend

In part 1 a story could only fix order entry's state. Now it can supply services
instead, so order entry's own logic runs. A story renders order entry with
`createMicroFrontend` from part 2, the same factory the shell adapter uses. A
small helper supplies the shell services, which log to Storybook's actions
panel, and takes the services and initial state from the story.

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

## The test harness

The harness is a page that runs order entry on its own, with the same services
as the app. These are the services the shell adapter defined inline in part 2,
moved into a module of their own so the harness runs them rather than a copy.
The module is still host code: order entry never imports it, so only the hosts
know about the shell's API.

{% example "micro-frontends/part-3/services/order-entry-services.ts" %}

The harness adapter is then the shell adapter with the shell services swapped.

{% exampleDiff "micro-frontends/part-3/shell-adapter/mount-order-entry.ts", "micro-frontends/part-3/harness/mount-order-entry.ts" %}

Everything apart from the shell services is the app's code: order entry, its
services and the shell's REST client, which makes real requests over the
network. A test against the harness runs the same code as the app, so it isn't a
unit test with a page around it. The tests only mock the responses, which we'll
come to.

The fake shell services are there for tests to drive and inspect. They show
notifications as alerts in a region labelled Notifications, as the shell does,
and the page lets a test render order entry and publish a message as another
micro-frontend would.

{% example "micro-frontends/part-3/harness/main.ts" %}

## Two tiers of end-to-end tests

With a harness and a shell to run order entry in, end-to-end tests can run in
two tiers:

- **Tier 1:** order entry in the test harness, with the mocked backend. It's
  fast and deterministic, so it runs on every change.
- **Tier 2:** order entry inside the deployed app, against the real services.
  It's slower and depends on an environment, so it runs after a deployment.

Both tiers test the same behaviour, so they should share the same specs. Tier 1
runs order entry with the harness adapter, and tier 2 runs the deployed app with
nothing swapped in. The tiers only differ in how they get order entry on screen
and how they set up the state a spec starts from, and each tier provides those
two things. `mount` renders order entry in the harness or navigates to it in the
app, and setup functions prepare the state.

<copy-to-clipboard data-url="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-tiers.png" class="ctc-image">
  <figure>
    <img src="/img/blog/developing-and-testing-micro-frontends-in-isolation/test-tiers.png" alt="Diagram showing one end-to-end spec using a shared order entry driver and a tier with mount and setup functions. Tier 1 renders order entry in the test harness with a mocked backend, and tier 2 navigates to it in the deployed app with the real shell and services">
    <figcaption>
      One spec, two tiers: each tier mounts order entry and sets up its own data
    </figcaption>
  </figure>
</copy-to-clipboard>

{% example "micro-frontends/part-3/e2e/tier.ts" %}

The setup functions are what let the specs run in both tiers. Each one does
whatever the tier needs to reach a state, such as selecting an instrument, and
returns what the spec needs to know about it, such as the instrument and its
quantity limit. The tiers don't have to share data, as long as each one can say
what data it used.

In the harness, mounting mocks the backend and renders order entry on the
harness page. The instrument comes from the mock data, and selecting it
publishes the message through the fake shell services.

{% example "micro-frontends/part-3/e2e/harness-tier.ts" %}

The mocked backend answers the harness's requests at the network, with
Playwright's routing, so the requests leave the page as they do in the app. It
answers from mock data that only tier 1 uses.

{% example "micro-frontends/part-3/e2e/mock-data.ts" %}

It returns proper responses, a 201 for a bid or a 422 with an error code over
the quantity limit, like the real orders service, and streams each instrument's
price on a steady tick.

{% example "micro-frontends/part-3/e2e/mock-backend.ts" %}

In the shell, mounting navigates to the page that order entry is on. Setup picks
an instrument the environment has, gets its quantity limit from the
environment's API and selects it in the instrument list, another micro-frontend.

{% example "micro-frontends/part-3/e2e/shell-tier.ts" %}

Using order entry is the same in both tiers, so the specs share a page object
for it. The driver finds the form by its labels and roles, and the notifications
by the label of their region, which the harness's fake notifications share. It
doesn't know which tier it's in.

{% example "micro-frontends/part-3/e2e/order-entry-driver.ts" %}

Playwright fixtures give each spec `mount` and `setup` for the tier it's running
in, and the driver. Each tier is a Playwright project that sets the `tierName`
option and the URL to test against, so the harness project runs on every change
and the shell project runs against a deployed environment. The fixtures pick the
tier, so it never appears in a spec.

{% example "micro-frontends/part-3/e2e/fixtures.ts" %}

The specs cover bid submission, on its success and failure paths. Each one
mounts order entry, sets up the state it needs and uses the driver, and asserts
against what setup returned rather than values it knows in advance.

{% example "micro-frontends/part-3/e2e/order-entry.e2e.ts" %}

## Test data in each tier

Part 2 ended on the cost of keeping the test data in step between the tiers. The
same specs run in both tiers, so their assertions have to hold against the
mocked backend and the real one. Swapping the backend behind order entry is
free, but it doesn't make the data behind each backend agree.

With setup, the tiers don't have to keep their data in step. A spec that
submitted a bid over a quantity limit of 1,000 would pass in tier 1 and fail in
tier 2 the day the environment's limit changed, and keeping mocks in line with
an environment by hand drifts. With setup returning the limit, the spec doesn't
depend on either value. Tier 1's mock data can change to cover a new case
without touching the environment, and tier 2 reads its data from the environment
as it stands.

Some data never agrees. The harness sends a fixed price, but in the deployed app
the price keeps changing, so a shared spec can't assert one. Showing the price
doesn't need an end-to-end test anyway: order entry's unit tests and stories
cover it. The end-to-end specs cover the feature that goes through the backend:
submitting a bid.

Setup moves the cost rather than removing it. Specs have to use what setup
returns, and each tier's setup needs data to return. Tier 2 depends on the
environment having an instrument it can use and an API that reports its limits,
and a spec that needs a new kind of state needs a setup function in every tier.

## What's next

Order entry now runs in three hosts with an adapter for each, and its end-to-end
specs run in two tiers through one driver. The trade-off is more indirection: a
port and an adapter for every host, and a mount and setup functions for every
tier.

The test harness is also where everything converges. Every action, state change
and request goes through a port, so the harness sees everything. In part 4 we'll
put telemetry behind a port too, so the tests can assert on the same traces,
metrics and error codes that production emits.
