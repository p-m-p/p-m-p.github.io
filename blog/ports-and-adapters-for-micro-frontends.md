---
title: Ports and adapters for micro-frontends
description:
  A micro-frontend coupled to its shell is hard to test and reuse. Hexagonal
  architecture defines it by what it needs, so the same micro-frontend can run
  in a production shell, Storybook and a test harness.
date: 2026-12-02
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
series:
  name: Hexagonal architecture for micro-frontends
  part: 1
social_card: ports-and-adapters-for-micro-frontends.jpg
---

Micro-frontend architecture for enterprise-level web applications is an
effective approach when many teams are building features in the same app, but it
takes planning and discipline in the execution to get right. In this series of
posts I'll cover how to apply hexagonal architecture (ports and adapters) to
these micro-frontends so that teams can develop and test them in isolation.

<!-- vale write-good.Passive = NO -->

The core idea is that a micro-frontend is defined by what it needs, not where it
runs. In this post I'll introduce the pattern with a single micro-frontend, from
the problem it solves through to running it in the shell.

<!-- vale write-good.Passive = YES -->

## The problem with micro-frontends that know where they live

I'll use a trading app as an illustration of the concepts covered in these
posts, but the ideas are portable to any large web app. Within it the
micro-frontends need to interact with each other and with the shell, the app
that loads them and makes available a set of capabilities such as sending
messages to other micro-frontends and managing global state like account
settings.

These shared capabilities come in the form of packages that the shell shares
with the micro-frontends as singletons at runtime. Teams run a development
version of the shell on their machine and build their micro-frontends using the
shared capabilities.

{% example "micro-frontends/part-1/problem/order-entry.ts" %}

This is a common approach and teams can do it well with the right abstractions
and use of testing utilities like
[Mock Service Worker (MSW)](https://mswjs.io/). Over time, the coupling to the
shell across the micro-frontend tends to make it difficult to maintain, with
changes to the shell's packages needed in many locations across the codebase.

To run this form you need the shell, its services and a backend. To test it you
need to mock all three. To host it anywhere else you need to recreate them or
rewrite the form.

With an interface defined at the edges of the micro-frontends that abstracts
state changes coming in and actions going out, teams can develop and test them
without the shell, and run them in more than one host.

## Hexagonal architecture in front-end terms

<!-- vale write-good.Passive = NO -->

Alistair Cockburn described
[hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture),
or ports and adapters, in 2005 as a way for an application "to be developed and
tested in isolation from its eventual run-time devices and databases". Replace
devices and databases with the shell and its shared modules and the same goal
applies to a micro-frontend. The pattern has three parts:

<!-- vale write-good.Passive = YES -->

- **The application** is the micro-frontend's logic and state: the bid it builds
  from the user's input, the instrument it's for and whether it's in flight. The
  order entry form drives it and ships with it.
- **A port** is an interface that describes what the micro-frontend needs from
  the outside, in its own terms. Order entry needs to know which instrument the
  bid is for and to submit the bid.
- **An adapter** implements the port for one host. In the production shell,
  submitting a bid calls the shell's API and notifies the user of the outcome.
  In Storybook it can show the form mid-submission without making a request.

In Cockburn's article the UI sits outside the application and drives it through
a port, which means tests can take its place. The same applies to a
micro-frontend built this way: its UI only reads state and calls actions, and
never reaches past the port. The UI is also part of what a micro-frontend ships,
so it needs testing too. In Storybook and the test harness the real UI stays in
place and the adapter behind the port changes.

The important change is the direction of the dependencies. `OrderEntry` imports
`@shell/api` and `@shell/notifications`, so the micro-frontend depends on the
shell. A port inverts the dependency. The micro-frontend defines the interface,
each adapter depends on that interface to fulfil it and the host chooses which
adapter to provide when it mounts the micro-frontend. The micro-frontend never
imports an adapter, so it doesn't know which host it's running in.

The port covers traffic in both directions. State changes come in, such as the
user selecting a different instrument in another micro-frontend, and actions go
out, such as submitting a bid. The number of sides on the hexagon has no
meaning, it just leaves room to draw an adapter for each host.

<copy-to-clipboard data-url="/img/blog/ports-and-adapters-for-micro-frontends/micro-frontend-hexagon.png" class="ctc-image">
  <figure>
    <img src="/img/blog/ports-and-adapters-for-micro-frontends/micro-frontend-hexagon.png" alt="Diagram of an order entry micro-frontend inside a hexagon labelled port, state in and actions out. Three adapters point inwards to the port: production shell using the shell API and notifications, Storybook using in-memory fakes and test harness using a mocked backend">
    <figcaption>
      The order entry micro-frontend depends only on its port; each host supplies an
      adapter
    </figcaption>
  </figure>
</copy-to-clipboard>

## Defining the port

Notifying the user and calling the API are both consequences of submitting a
bid, and neither needs the form. If they move out to the adapter then order
entry only needs two things from the outside: the state to render and the
actions the user can take.

{% example "micro-frontends/part-1/order-entry/port.ts" %}

There's no mention of an API, a notification or a message from another
micro-frontend. Those are details of the host, and by the time they reach the
port they've become state or actions described in order entry's own terms.

The micro-frontend isn't just the UI. It owns the shape of its state, the
actions and the controller that connects them to the form. The values live
outside in an external store that the adapter supplies. The adapter writes to
the store, whether that's because a request started or a message arrived from
elsewhere in the shell, and the micro-frontend subscribes to the changes.

`submitBid` doesn't return anything. The outcome belongs to the adapter, and
whatever the form needs to know about it comes back through the state. If the
form needed to show an inline error, for example, that would be another property
on `OrderEntryState`.

### A controller for state and actions

The port is plain TypeScript with no dependency on Lit. To use it from the
element, [context](https://lit.dev/docs/data/context/) provides the port and a
[reactive controller](https://lit.dev/docs/composition/controllers/) connects it
to the element's lifecycle.

{% example "micro-frontends/part-1/order-entry/controller.ts" %}

The element reads state and calls actions through the controller. It never sees
the store's `subscribe` function, the adapter or the host. The context value is
the port rather than the state, so it doesn't change when the state does.

With the controller in place, `OrderEntry` no longer imports anything from the
shell.

{% exampleDiff "micro-frontends/part-1/problem/order-entry.ts", "micro-frontends/part-1/order-entry/order-entry.ts" %}

### An adapter for the shell

The code we removed from `OrderEntry` hasn't gone away, it's moved to the
adapter for the production shell. This is the only place that knows about the
shell's packages and the API route.

First it needs a store. A small function covers the `getState` and `subscribe`
functions the port asks for, along with a `setState` function for the adapter
that the port's type doesn't expose.

{% example "micro-frontends/part-1/shell-adapter/create-store.ts" %}

The adapter creates the store, keeps it up to date and provides the port to the
micro-frontend before mounting it.

{% example "micro-frontends/part-1/shell-adapter/mount-order-entry.ts" %}

The shell calls `mountOrderEntry` with the element it has set aside for the
micro-frontend and the micro-frontend runs as it did before.

## Why the API client belongs in the adapter

In the first version of `OrderEntry` the micro-frontend knew the API route, the
shape of the request and which client to send it with. The shell configured that
client with the endpoint and authentication, so the micro-frontend depended on
it without owning it.

Now only the adapter imports `@shell/api`. The host decides how a bid reaches
the backend: which endpoint it goes to, how it authenticates the request,
whether it caches the result and what happens when the request fails. If the app
moves the orders API from REST to GraphQL, or adds a retry policy, the shell
adapter changes and the micro-frontend doesn't.

The other hosts don't need an API client at all. To show the form mid-submission
in Storybook, the store only has to return that state, and the action doesn't
have to do anything.

{% example "micro-frontends/part-1/order-entry/order-entry.stories.ts", "story" %}

An API client is one way of fulfilling the port, not a dependency of the
micro-frontend.

## One micro-frontend, three hosts

The same `OrderEntry` element and controller run in each host. The only thing
that changes is the adapter wrapped around them.

- **Production shell:** loaded with Module Federation. The adapter calls the
  shell's API, notifies the user and listens for messages from other
  micro-frontends.
- **Storybook:** in-memory fakes with no shell, API or network. Stories can show
  any state, such as a bid mid-submission or an instrument that has just
  changed.
- **Test harness:** requests go to a mocked backend with deterministic data.
  Every action and state change passes through the port, so the harness can also
  check what order entry reports, such as how long a bid takes, against
  performance budgets.

## What's next

Order entry is a single element, so one controller is enough to connect it to
its port. That doesn't hold up for long though. An app has many micro-frontends,
each with its own port, and we'd end up writing the same wiring every time:
providing the port, subscribing to the store, reaching shell services like
notifications and messages, and only updating an element when the state it reads
has changed.

In part 2 we'll move all that into a base micro-frontend, with a generic port
and a factory that builds the store and controllers from whatever an adapter
supplies. Each micro-frontend then only has to describe its own state and
actions, which is where the pattern starts to pay off when lots of teams are
building them.
