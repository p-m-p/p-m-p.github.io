---
title: What belongs in a design system
description:
  A design system holds the components that product teams share, and leaves the
  rest with the teams that need them. What a component knows about the product
  decides where it belongs, from a general button to a price tile made for
  trading.
draft: true
date: 2026-12-24
tags:
  - posts
  - web components
  - design systems
  - lit
  - architecture
series:
  name: Building a design system with web components
  part: 1
---

A design system gives teams a shared set of components, so everything they build
looks and behaves consistently. Each team also needs components for its own
domain, such as a price tile for trading. Adding all of these to the system
fills it with components that only one team uses, and leaves its maintainers
responsible for features they don't own.

Whether a component belongs in the system depends on what it knows about. A
button works the same way anywhere. A price tile only makes sense in trading,
and even the tile shouldn't know where its prices come from.

## Core, recipes and features

The price tile is for a single instrument, which is anything that can be traded,
such as a company's shares. It shows the instrument's mid price, with the bid,
the offer and the spread between them, and lets someone choose either price to
trade at. In the page's HTML, it's one element.

{% example "lit-design-system/part-1/01-using-the-tile.html" %}

Its appearance, data and behaviour come from three layers:

- **Core** holds the components and tokens that any feature can use. The tile
  uses its card, typography and buttons.
- **Recipes** put core components together for the product domain, and belong in
  the system when more than one team needs them. The tile itself is a recipe,
  for showing and choosing prices.
- **Product features** provide the data and behaviour: live prices, and what
  happens when someone chooses one. A feature is part of an app or a
  micro-frontend, and keeps any recipe that only it needs.

<figure>
{% include "diagrams/design-system-layers.svg" %}
<figcaption>Each layer only depends on the layers inside it</figcaption>
</figure>

The design system is core and the recipes that teams share. Features are built
with it, but aren't part of it.

### Core components are general

Core holds components such as typography, buttons, form fields and cards, along
with the tokens for colour, spacing and type. Nothing in it is specific to the
product domain.

Core also controls how its components can vary. The button has a `color`, which
is primary, secondary, positive or negative, and a `variant`, which is filled,
outlined or text. The names describe a role instead of a literal colour, so core
can change its palette without a change to every button. Recipes pick from those
options, and the button doesn't need to know what they're for.

Core components go straight into the system. Almost every feature needs a
button, so it can be designed as a shared component from the start.

### Recipes are specific to the product domain

A recipe puts core components together for a particular job. The price tile is
one, as are a price ticker, an order entry form and an order book.

The tile's shadow root is made of core components.

{% example "lit-design-system/part-1/02-inside-the-tile.ts", "template" %}

Someone sells at the bid and buys at the offer, so the tile makes the bid button
negative and the offer button positive. It also knows how to lay the prices out,
and that the spread is the difference between the bid and the offer. It doesn't
know where the prices come from or what happens when someone chooses one. Values
come in as properties, and a `price-select` event goes out.

A recipe can also have its own tokens, such as one for the colour of a bid,
which take their values from core.

Recipes usually start in a product feature, built in place with input from
design, and are extracted into the system when another team needs them. Many
never leave the feature they started in, and that isn't a failure of the system,
as they're still made from its parts.

### Product features provide the data and behaviour

The consumers of the price tile are product features, which connect it to their
own data. They update the prices as they change, and decide what happens when
the tile dispatches a `price-select` event, such as opening order entry at the
chosen price.

None of this belongs in the design system. One consumer can use a different
price feed from another, or place an order straight away, without the tile
changing.

The tile's properties and its event are all that a consumer works with. As the
tile is a custom element, they're
[the same in React, Angular or plain JavaScript](/blog/custom-elements-in-a-world-of-frameworks/),
so one recipe serves teams that use different frameworks.

## How the layers work together

### Dependencies go one way

Features depend on recipes, and recipes depend on core. It never goes the other
way: the button doesn't know about the tile, and the tile doesn't know about the
feature it's in.

The direction decides how far a change reaches. A change to the tile only
affects the features that show it, but a change to the button affects every
recipe and feature in the product. Anything specific to the product domain stays
in the recipes, where it can change without affecting the rest of the product.

When a recipe needs something that core doesn't have, what's added to core
should be general. If a recipe needs an icon in a button, core adds an icon slot
to the button, and the recipe chooses the icon.

### Every layer follows the same naming convention

The layers only feel like one system if they work the same way. Someone who has
used the button should already know how to set the `color` and `variant` of a
badge. For that, attributes, events and tokens need to follow the same naming
convention in every component:

- **Attributes** have the same name wherever they do the same job. Every form
  field has a `label`, and every control that can be turned off has `disabled`.
- **Events** use the native name when a native element does the same thing, so a
  form field dispatches `change` and a dialog dispatches `close`. Recipes name
  their events for the subject, then the action, such as `price-select`.
- **Tokens** in core are named for the type of value, where it's used, then its
  role, such as `--ds-color-text-negative` and `--ds-color-border-negative`. A
  component's own tokens start with its name, such as `--button-radius`.

{% example "lit-design-system/part-1/03-consistent-names.html" %}

Recipes follow the same conventions. Their tags have their own prefix, and they
use the words of the product domain, but a recipe should be as predictable as a
core component.

Names are hard to change once features use them, so the conventions need
agreeing before the first component is built.

## What's next

The next post moves on to building the system with web components and
[Lit](https://lit.dev/), starting with how the components are loaded and
defined. A feature should be able to use the price tile without needing to know
which core components are inside it.
