---
title: Building a base micro-frontend
description:
  TODO — one or two sentences. A generic base micro-frontend turns the port into
  context, reactive controllers and an external store, so each micro-frontend
  only describes its own state and actions.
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

**TODO: summary for skimmers.** Recap part 1 in a sentence, then the takeaway: a
generic base micro-frontend and a factory do all the wiring, so concrete
micro-frontends only declare their state and actions, and never manage the
store's lifecycle.

## From port to element

**TODO:** Bridge from part 1. The port is a TypeScript interface; the
micro-frontend's elements need a way to reach it. Set out the three pieces this
post builds: the micro-frontend context, the controllers, and the base
micro-frontend created by a factory.

## The micro-frontend context

**TODO:** Providing the adapter's implementation of the port to the
micro-frontend's elements with `@lit/context`, which works whatever the shell is
built with. Code sample: the context and its provider. Explain why the context
holds the port implementation and the store, rather than state values, so it
never changes after the micro-frontend mounts.

## Controllers are the only way out

**TODO:** Elements only reach the outside world through reactive controllers,
such as `NotificationsController`, `SettingsController`, `PublishController` and
`SubscribeController`, and the theme. Code sample: one or two platform
controllers. Point out that elements never import an adapter, which is what
keeps the micro-frontend host-agnostic.

## A generic base micro-frontend

**TODO:** The base micro-frontend port is generic. Micro-frontend-specific state
and actions sit outside the base and are supplied as type parameters. Code
sample: the generic `MicroFrontendPort<TState, TActions>` interface, then the
quote micro-frontend extending it:

```ts
interface QuoteMicroFrontendPort extends MicroFrontendPort<
  QuoteState,
  QuoteActions
> {}
```

Explain what lives in the base (platform services, store access, the generic
`StoreController` and shared controllers) and what each micro-frontend adds.

<copy-to-clipboard data-url="/img/blog/building-a-base-micro-frontend/micro-frontend-factory.png" class="ctc-image">
  <figure>
    <img src="/img/blog/building-a-base-micro-frontend/micro-frontend-factory.png" alt="Diagram showing an adapter supplying domain implementations and platform services to a micro-frontend factory, which creates the external store and the controllers used by the quote micro-frontend's elements">
    <figcaption>
      The factory builds the store and controllers from the parts an adapter supplies
    </figcaption>
  </figure>
</copy-to-clipboard>

## Creating micro-frontends with a factory

**TODO:** The factory takes the parts an adapter supplies, the domain
implementations and platform services, and creates the micro-frontend: the
external store and the context value the controllers read. Code sample: the
factory signature and a cut-down implementation. Emphasise that concrete
micro-frontends never create or dispose of the store.

## Why an external store

**TODO:** The base micro-frontend owns a store that controllers subscribe to.
Reasons to cover:

- Sources outside the elements, such as event bus messages and live prices,
  update state directly.
- Controllers select just the slice they need and only request an update when it
  changes, so a price tick doesn't update elements that don't show it.
- Micro-frontend logic can be tested without Lit or the DOM.

## The quote micro-frontend

**TODO:** Put it together. The quote micro-frontend declares its state and
actions, adds its own controllers (such as `QuotesController` and
`SubmitOrderController`) on top of the base, and its elements use only
controllers. Code sample: the quote micro-frontend's definition and one element.

## What's next

**TODO:** Point to part 3, running this same micro-frontend in three hosts and
testing it in two tiers. Link to the companion repository.
