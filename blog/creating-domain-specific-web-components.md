---
title: Creating domain-specific web components
description:
  A domain-specific web component, such as a price tile, puts a design system's
  components together for one area of a product. It takes its data as
  properties, has design tokens of its own, and can be shared when other teams
  need it.
draft: true
date: 2026-12-29
tags:
  - posts
  - web components
  - design systems
  - lit
  - architecture
series:
  name: Building a design system with web components
  part: 5
---

A domain-specific web component shows something that only makes sense in one
area of a product, such as a price tile for trading. It's a
[recipe](/blog/what-belongs-in-a-design-system/), made from a design system's
core components, such as buttons, cards and typography.

The feature that needs the tile is the best place to create it. The tile will
change often while the team finds out what it needs, and there it can change
without waiting for a release.

## Putting core components together

The tile shows an instrument's price and whether it's up or down since the last
close, with a button for the bid, a button for the offer and the spread between
them. It's made from a card, typography and buttons, so it gets their styles and
focus handling without any code of its own. Its tag is `trading-price-tile`, as
a recipe's tag starts with its product domain.

### A recipe chooses the components and their options

The tile decides which components to use, which options to set and where they
go. The card looks after its padding and the buttons look after their colours,
so a change to either one reaches the tile as well.

{% example "lit-design-system/part-5/01-price-tile.ts" %}

### Data comes in as properties and choices go out as events

The tile has properties for the instrument and its prices, and leaves fetching
them to the feature. Choosing a price dispatches an event that says which side
was chosen and at what price, and the module declares the event's type for the
features that listen to it.

{% exampleDiff "lit-design-system/part-5/01-price-tile.ts", "lit-design-system/part-5/02-price-tile-event.ts" %}

The feature connects the tile to its own price feed, and decides what happens
next.

{% example "lit-design-system/part-5/03-feature.ts" %}

Keeping the two apart makes the tile easier to test, as a test can set a price
and doesn't need a feed. It's also what lets the tile move out of the feature
later without being rewritten.

## Tokens for the product domain

Core tokens have names that make sense in any component, such as
`--ds-color-text-negative`. A recipe token gives one of those values a name that
says what it's for in the recipe, such as `--price-tile-down-color` for a price
that's down since the last close.

### A recipe's tokens take their values from core tokens

The tile needs styles for the grid that puts the bid and offer buttons side by
side, and for the price, which has a colour and a triangle to show whether it's
up or down. Each value they use is a token, named after the component and then
what it's for.

{% example "lit-design-system/part-5/styles/price-tile.ts" %}

This module is
[generated from the token definitions](/blog/bundling-lit-design-tokens/). The
spacing and the colours come from core tokens, so they change when those do, and
the colours work in light and dark. The triangles are specific to the tile, so
their values are set in its own tokens.

The tile imports the tokens and uses them in its styles.

{% exampleDiff "lit-design-system/part-5/02-price-tile-event.ts", "lit-design-system/part-5/04-price-tile-styles.ts" %}

Text in the typography component inherits its colour, so the tile can set it
from outside. The bid and offer don't need tokens here, as they're in buttons
that already have the right colours.

### Each recipe has its own tokens

Recipe tokens are named for what they mean in one component, even when they
share a value with another. An order book, which lists the current bids and
offers for an instrument, has a token for the colour of each, such as
`--order-book-bid-color`. That takes its value from `--ds-color-text-negative`,
the same as `--price-tile-down-color`, but the colour of a bid can change in the
order book without affecting a price that's down in the tile.

## Sharing a recipe with other teams

Many recipes stay in the feature they were created for. When a second team needs
one, it moves into the design system's `trading` package, where it's
[tested and documented](/blog/building-and-testing-a-web-component-library/) in
the same way as every other component.

Following the design system's governance from the start is what makes the move
possible. The design team has been involved throughout, and the tile already has
[the same naming conventions](/blog/what-belongs-in-a-design-system/#every-layer-follows-the-same-naming-convention)
as the core components and
[a public API](/blog/designing-a-public-api-for-web-components/) that doesn't
depend on the feature it was created for. That feature then imports the tile
from the package, as any other team does.

{% exampleDiff "lit-design-system/part-5/03-feature.ts", "lit-design-system/part-5/05-feature-with-package.ts" %}

## What's next

The next post covers maintaining a design system that several teams depend on,
starting with who looks after the core components and who looks after the
recipes. It then follows a change from its review to its release, with semantic
versioning and deprecations that give teams time to move before anything is
removed.
