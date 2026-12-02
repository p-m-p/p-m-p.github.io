---
title: Building a base micro-frontend
description:
  A base micro-frontend splits the port into what the elements use and what the
  host provides, and a factory does the wiring, so each micro-frontend only
  describes its own state, actions and services.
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
  part: 2
---

In the [first post](/blog/ports-and-adapters-for-micro-frontends/) in this
series we gave an order entry micro-frontend a port, so the same element could
run in the shell, Storybook and a test harness with a different adapter in each.
That works for one micro-frontend, but the adapter ended up doing more than
connecting the micro-frontend to its host.

In this post we'll build a base micro-frontend that every micro-frontend in an
app can share. It splits the port into what the elements use and what the host
provides, and a factory does the wiring, so each micro-frontend only describes
its own state, actions and services.

## The adapter does too much

The shell adapter from part 1 creates the store, sets `isSubmitting` while a bid
is in flight, calls the API, notifies the user of the outcome and updates the
instrument when a message arrives from another micro-frontend. Only the API call
and the shell services are specific to the shell. Everything else is how order
entry behaves, and it's the same in every host.

To show the form submitting a bid in Storybook, or to test it in the harness,
each adapter would have to repeat that behaviour. Copies drift, and a test that
passes against the harness adapter's copy doesn't say much about the shell's.

Across every micro-frontend in an app, each team would also end up writing the
same store, context and subscription code. The base micro-frontend takes all of
that on:

- A generic port that each micro-frontend fills in with its own state, actions
  and services.
- A factory that creates the store and the micro-frontend's logic from whatever
  an adapter supplies.
- A controller that connects an element to the slice of state it reads.

The behaviour moves into the micro-frontend, and the adapter only supplies the
services it depends on.

## A port with two sides

Hexagonal architecture has two kinds of port. Driving ports are for whatever
uses the application, such as a UI or a test, and driven ports are for whatever
the application uses, such as a database or another service. The port in part 1
only had the driving side. It described how the elements use the micro-frontend,
through state and actions, and left everything the micro-frontend needs from
outside to the adapter.

The base micro-frontend's port describes both sides.

```ts
// micro-frontend/port.ts
export interface Store<TState> {
  getState: () => TState;
  subscribe: (listener: () => void) => () => void;
}

// Driving side: what the micro-frontend's elements use
export interface MicroFrontendPort<TState, TActions> {
  store: Store<TState>;
  actions: TActions;
}

// Driven side: services every host provides, whatever the micro-frontend
export interface ShellServices {
  notifications: {
    success: (message: string) => void;
    error: (message: string) => void;
  };
  messages: {
    subscribe: <T>(topic: string, listener: (message: T) => void) => () => void;
  };
}

// What an adapter supplies to create a micro-frontend
export interface Adapter<TState, TServices> {
  services: TServices;
  shell: ShellServices;
  initialState?: Partial<TState>;
}
```

`MicroFrontendPort` has the same shape as the order entry port from part 1, a
read-only store and some actions, with the state and actions as type parameters.
`ShellServices` are the same for every micro-frontend in the app, so they're
defined once in the base. `services` is whatever a particular micro-frontend
needs from the backend, and `initialState` lets an adapter start the
micro-frontend in a particular state, such as the instrument the shell opened it
with.

Order entry fills in the type parameters.

```ts
// order-entry/port.ts
export type Bid = { instrumentId: string; price: number; quantity: number };

export type OrderEntryState = {
  instrumentId: string;
  price?: number;
  isSubmitting: boolean;
};

export type OrderEntryActions = {
  submitBid: (bid: Bid) => void;
};

// What order entry needs from every host
export type OrderEntryServices = {
  orders: { submitBid: (bid: Bid) => Promise<void> };
  prices: {
    subscribe: (
      instrumentId: string,
      listener: (price: number) => void,
    ) => () => void;
  };
};
```

Order entry now shows a live price for the instrument as well. The price can
change many times a second, while the instrument and the form only change when
the user does something. That difference matters when we connect elements to the
store.

`OrderEntryServices` is the driven side of order entry's port. Order entry needs
to submit a bid and watch the price of an instrument, and the port doesn't say
how either is done. The shell adapter uses the shell's REST API, Storybook can
return canned prices and the test harness points at a mocked backend.

## Defining a micro-frontend

**TODO:** `defineMicroFrontend` takes the initial state, an `actions` function
and an optional `connect` function, both given `getState`, `setState`, the
services and the shell services. It also creates the micro-frontend's context.
Code sample: `micro-frontend/define.ts`, then order entry's definition with
`submitBid` (`isSubmitting`, the orders service, notifications) and `connect`
(instrument-selected messages and the price subscription). This is the logic
that was in the part 1 adapter, now written once, and it can be tested without
Lit or a DOM.

## Creating micro-frontends with a factory

**TODO:** `createMicroFrontend` builds the store from the definition's initial
state and the adapter's `initialState`, creates the actions and connects the
micro-frontend, and returns the port and a `dispose` function. Elements get the
store without `setState`. `mount` provides the port with `ContextProvider`,
appends the element and returns a cleanup. Concrete micro-frontends never create
or dispose of the store.

<copy-to-clipboard data-url="/img/blog/building-a-base-micro-frontend/micro-frontend-factory.png" class="ctc-image">
  <figure>
    <img src="/img/blog/building-a-base-micro-frontend/micro-frontend-factory.png" alt="Diagram showing an adapter supplying domain implementations and shell services to a micro-frontend factory, which creates the external store and the controllers used by the quote micro-frontend's elements">
    <figcaption>
      The factory builds the store and controllers from the parts an adapter supplies
    </figcaption>
  </figure>
</copy-to-clipboard>

## Controllers that select state

**TODO:** A generic `StoreController` replaces the part 1 controller. It takes
the micro-frontend's context and a selector, and only requests an update when
the selected value changes. Code sample: `micro-frontend/store-controller.ts`,
then `<order-entry-price>` selecting the price and `<order-entry>` selecting the
instrument and `isSubmitting`. A price tick updates the price element and not
the form. Cover why an external store: state changes from outside the elements,
such as messages and prices, and controllers only update for their slice.

## The shell adapter, again

**TODO:** The part 1 adapter shrinks to a list of services: the orders and
prices services from the shell's REST API, the shell's notifications and
messages, and the instrument as `initialState`. Code sample: the new
`mountOrderEntry`, contrasted with part 1. Mention in a sentence that Storybook
and the test harness supply their own services the same way, and leave the
detail to part 3.

## What's next

**TODO:** Point to part 3: the Storybook and test harness adapters for order
entry, the two test tiers, and what it costs to keep test data in step between
them.
