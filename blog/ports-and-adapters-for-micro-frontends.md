---
title: Ports and adapters for micro-frontends
description:
  A micro-frontend coupled to its shell is hard to test and reuse. Hexagonal
  architecture defines it by what it needs, so the same micro-frontend can run
  in a production shell, Storybook and a test harness.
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
  part: 1
---

Micro-frontend architecture for enterprise-level web applications is an
effective approach when many teams are building features in the same app, but it
takes planning and discipline in the execution to get right. In this series of
posts I'll cover how to apply hexagonal architecture (ports and adapters) to
these micro-frontends so that they can be developed and tested in isolation.

The core idea is that a micro-frontend is defined by what it needs, not where it
runs. In this post I'll introduce the pattern with a single micro-frontend, from
the problem it solves through to running it in the shell.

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

```ts
import { LitElement, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";

// Shared first-party singleton: the shell configures the endpoint and auth
import { api } from "@shell/api";

// Shared first-party singleton: only works when the shell has loaded it and
// rendered its notification UI
import { notifications } from "@shell/notifications";

type Bid = { instrumentId: string; price: number; quantity: number };

@customElement("order-entry")
export class OrderEntry extends LitElement {
  @property() instrumentId = "";
  @state() isSubmitting = false;

  async #onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const bid: Bid = {
      instrumentId: this.instrumentId,
      price: Number(form.get("price")),
      quantity: Number(form.get("quantity")),
    };

    this.isSubmitting = true;
    try {
      // The micro-frontend knows the app's API route and payload
      await api.post("/orders/bids", bid);
      notifications.success(`Bid submitted at ${bid.price}`);
    } catch {
      notifications.error("Bid could not be submitted");
    } finally {
      this.isSubmitting = false;
    }
  }

  render() {
    return html`
      <form @submit=${this.#onSubmit}>
        <label>
          Bid price
          <input name="price" type="number" min="0" step="any" required />
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" required />
        </label>
        <button ?disabled=${this.isSubmitting}>Submit bid</button>
      </form>
    `;
  }
}
```

This is a common approach and it can be done well with the right abstractions
and use of testing utilities like
[Mock Service Worker (MSW)](https://mswjs.io/). Over time, the coupling to the
shell across the micro-frontend tends to make it difficult to maintain, with
changes to the shell's packages needed in multiple locations across the
codebase.

So what's the problem? To run this form we need the shell, its services and a
backend, and to test it we have to mock the lot. Hosting it anywhere else means
recreating all of that or, more likely, rewriting the form.

If we define an interface at the edge of the micro-frontend that abstracts state
changes coming in and actions going out, we can develop and test it without the
shell and run it in more than one host.

## Hexagonal architecture in front-end terms

Alistair Cockburn described
[hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture),
or ports and adapters, in 2005 as a way for an application "to be developed and
tested in isolation from its eventual run-time devices and databases". Replace
devices and databases with the shell and its shared modules and the same goal
applies to a micro-frontend. The pattern has three parts:

- **The application** is the micro-frontend's logic and state: the bid it builds
  from the user's input, the instrument it's for and whether it's being
  submitted. The order entry form drives it and ships with it.
- **A port** is an interface that describes what the micro-frontend needs from
  the outside, in its own terms. Order entry needs to know which instrument the
  bid is for and to submit the bid.
- **An adapter** implements the port for one host. In the production shell,
  submitting a bid calls the shell's API and notifies the user of the outcome.
  In Storybook it can show the form mid-submission without making a request.

So where does the UI fit in? In Cockburn's article the UI sits outside the
application and drives it through a port, which means tests can take its place.
The same applies to a micro-frontend built this way: its UI only reads state and
calls actions, and never reaches past the port. The UI is also part of what a
micro-frontend ships, so it needs testing too. In Storybook and the test harness
the real UI stays in place and the adapter behind the port changes.

The important change is the direction of the dependencies. `OrderEntry` imports
`@shell/api` and `@shell/notifications`, so the micro-frontend depends on the
shell. With a port the dependency is inverted. The micro-frontend defines the
interface, each adapter depends on that interface to implement it and the host
chooses which adapter to provide when it mounts the micro-frontend. The
micro-frontend never imports an adapter, so it doesn't know which host it's
running in.

The port covers traffic in both directions. State changes come in, such as the
user selecting a different instrument in another micro-frontend, and actions go
out, such as submitting a bid. And no, the number of sides on the hexagon
doesn't mean anything, it just leaves room to draw an adapter for each host.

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

Let's start with what order entry actually needs. Notifying the user and calling
the API both happen as a result of submitting a bid, and neither needs the form.
If we move them out to the adapter then order entry only needs two things from
the outside: the state to render and the actions the user can take.

```ts
// order-entry/port.ts
export type Bid = { instrumentId: string; price: number; quantity: number };

export type OrderEntryState = {
  // Changes when the user selects an instrument in another micro-frontend
  instrumentId: string;
  isSubmitting: boolean;
};

export type OrderEntryActions = {
  submitBid: (bid: Bid) => void;
};

export interface OrderEntryPort {
  // The micro-frontend can read the store but not write to it
  store: {
    getState: () => OrderEntryState;
    subscribe: (listener: () => void) => () => void;
  };
  actions: OrderEntryActions;
}
```

There's no mention of an API, a notification or a message from another
micro-frontend. Those are details of the host, and by the time they reach the
port they've become state or actions described in terms of order entry.

It's worth pointing out that the micro-frontend is more than the UI here. It
owns the shape of its state, the actions and the controller that connects them
to the form. The values live outside in an external store that the adapter
supplies. The adapter writes to the store, whether that's because a request
started or a message arrived from elsewhere in the shell, and the micro-frontend
subscribes to the changes.

`submitBid` doesn't return anything. The outcome belongs to the adapter, and
whatever the form needs to know about it comes back through the state. If the
form needed to show an inline error, for example, that would be another property
on `OrderEntryState`.

### A controller for state and actions

The port is plain TypeScript with no dependency on Lit. To use it from the
element, [context](https://lit.dev/docs/data/context/) provides the port and a
[reactive controller](https://lit.dev/docs/composition/controllers/) connects it
to the element's lifecycle.

```ts
// order-entry/controller.ts
import { ContextConsumer, createContext } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { Bid, OrderEntryPort, OrderEntryState } from "./port";

// Each host provides its adapter's port under this context
export const orderEntryPortContext = createContext<OrderEntryPort>(
  Symbol("order-entry-port"),
);

export class OrderEntryController implements ReactiveController {
  state!: OrderEntryState;
  #port: ContextConsumer<typeof orderEntryPortContext, ReactiveElement>;
  #unsubscribe?: () => void;

  constructor(private host: ReactiveElement) {
    this.#port = new ContextConsumer(host, { context: orderEntryPortContext });
    host.addController(this);
  }

  // State in: the element updates whenever the store changes
  hostConnected() {
    const { store } = this.#port.value!;
    this.state = store.getState();
    this.#unsubscribe = store.subscribe(() => {
      this.state = store.getState();
      this.host.requestUpdate();
    });
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }

  // Action out
  submitBid(bid: Bid) {
    this.#port.value!.actions.submitBid(bid);
  }
}
```

The element reads state and calls actions through the controller and never sees
the store's `subscribe` function, the adapter or the host. Providing the port
rather than the state also means the context value doesn't change when the state
does.

Here's the form again, this time with nothing imported from the shell.

```ts
// order-entry/order-entry.ts
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { OrderEntryController } from "./controller";

@customElement("order-entry")
export class OrderEntry extends LitElement {
  #orderEntry = new OrderEntryController(this);

  #onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    this.#orderEntry.submitBid({
      instrumentId: this.#orderEntry.state.instrumentId,
      price: Number(form.get("price")),
      quantity: Number(form.get("quantity")),
    });
  }

  render() {
    return html`
      <form @submit=${this.#onSubmit}>
        <label>
          Bid price
          <input name="price" type="number" min="0" step="any" required />
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" required />
        </label>
        <button ?disabled=${this.#orderEntry.state.isSubmitting}>
          Submit bid
        </button>
      </form>
    `;
  }
}
```

### An adapter for the shell

So where did the API call and the notifications go? They haven't gone away,
they've moved to the adapter for the production shell, which is now the only
place that knows about the shell's packages and the API route.

First it needs a store. A small function covers the `getState` and `subscribe`
functions the port asks for, along with a `setState` function for the adapter
that the port's type doesn't expose.

```ts
// shell-adapter/create-store.ts
export function createStore<T extends object>(initialState: T) {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setState: (changes: Partial<T>) => {
      state = { ...state, ...changes };
      for (const listener of listeners) listener();
    },
  };
}
```

The adapter creates the store, keeps it up to date and provides the port to the
micro-frontend before mounting it.

```ts
// shell-adapter/mount-order-entry.ts
import { ContextProvider } from "@lit/context";
import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { orderEntryPortContext } from "../order-entry/controller";
import type { Bid, OrderEntryPort, OrderEntryState } from "../order-entry/port";
import { createStore } from "./create-store";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  // The external store, created once for each mounted micro-frontend
  const store = createStore<OrderEntryState>({
    instrumentId,
    isSubmitting: false,
  });

  // State in: messages from other micro-frontends update the store
  const unsubscribe = messages.subscribe("instrument-selected", (message) =>
    store.setState({ instrumentId: message.instrumentId }),
  );

  // Actions out: submitting a bid calls the API and notifies the user
  async function submitBid(bid: Bid) {
    store.setState({ isSubmitting: true });
    try {
      await api.post("/orders/bids", bid);
      notifications.success(`Bid submitted at ${bid.price}`);
    } catch {
      notifications.error("Bid could not be submitted");
    } finally {
      store.setState({ isSubmitting: false });
    }
  }

  const port: OrderEntryPort = { store, actions: { submitBid } };
  new ContextProvider(container, {
    context: orderEntryPortContext,
    initialValue: port,
  });
  container.append(document.createElement("order-entry"));

  return () => {
    unsubscribe();
    container.replaceChildren();
  };
}
```

The shell calls `mountOrderEntry` with the element it has set aside for the
micro-frontend and, from the user's point of view, nothing has changed.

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

```ts
// order-entry/order-entry.stories.ts
import type { OrderEntryPort } from "./port";

const submittingPort: OrderEntryPort = {
  store: {
    getState: () => ({ instrumentId: "VOD.L", isSubmitting: true }),
    subscribe: () => () => {},
  },
  actions: { submitBid: () => {} },
};
```

That's the whole adapter, a handful of lines and no network in sight.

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
  record traces, metrics and error codes for end-to-end tests to assert on.

None of this is new on the back end, where ports and adapters have been around
for over twenty years, but front-end code rarely gets the same treatment.
Micro-frontends are a good place to start because the boundary already exists,
we just need to describe it.

## What's next

Order entry is a single element, so one controller is enough to connect it to
its port. That doesn't hold up for long though. An app has many micro-frontends,
each with its own port, and we'd end up writing the same wiring every time:
providing the port, subscribing to the store, reaching shell services like
notifications and messages, and only updating an element when the state it reads
has changed.

In part 2 we'll move all of that into a base micro-frontend, with a generic port
and a factory that builds the store and controllers from whatever an adapter
supplies. Each micro-frontend then only has to describe its own state and
actions, which is where the pattern starts to pay off when lots of teams are
building them.

From there the series runs the same micro-frontend in the shell, Storybook and a
test harness, takes an honest look at what it costs to keep test data in step
across them, and finishes in the test harness. With telemetry behind a port too,
Playwright can assert on the traces, metrics and error codes a micro-frontend
emits and catch regressions before they ship.
