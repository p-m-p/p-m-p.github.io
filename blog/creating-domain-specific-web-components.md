---
title: Creating domain-specific web components
description:
  A design system's buttons and cards don't know anything about the product. A
  component such as a price tile puts them together for one domain, starting in
  the feature that needs it and moving into the system when other teams do.
draft: true
date: 2026-12-29
tags:
  - posts
  - web components
  - design systems
  - lit
  - architecture
series:
  name: Building a design system
  part: 5
---

Core has buttons, cards and typography, but nothing that shows a price. A
feature that needs a price tile creates one from those components, with input
from design. The tile is a recipe: it adds what's specific to trading, and
leaves everything else to core.

The feature is the best place to create it. The tile will change often while the
team finds out what it needs, and there it can change without a release of the
design system.

## Putting core components together

The tile shows an instrument's mid price, with a button for the bid, a button
for the offer and the spread between them. Core already has a component for each
of those, so the tile gets their styles, focus handling and accessibility
without any code of its own.

### A recipe only styles its own layout

The tile decides which core components to use, which options to set and where
they go.

{% example "lit-design-system/part-5/01-price-tile.js", "layout" %}

The only styles are for the grid that puts the two prices side by side, with a
gap that comes from core's spacing. The card looks after its padding and the
buttons look after their colours, so a change to either in core reaches the tile
as well.

### Data comes in as properties and choices go out as events

The tile doesn't fetch prices or open order entry, even though only one feature
uses it. Choosing a price dispatches an event that says which side was chosen
and at what price.

{% example "lit-design-system/part-5/01-price-tile.js", "event" %}

The feature connects the tile to its own price feed, and decides what happens
next.

{% example "lit-design-system/part-5/02-feature.js" %}

Keeping the two apart makes the tile easier to test, as a test can set a price
and doesn't need a feed. It's also what lets the tile move out of the feature
later without being rewritten.

### Gaps in core are filled in core

Sometimes a design needs something that core's components don't do. Working
around it in the recipe, by copying the button or restyling it through a CSS
part, leaves the team with a button to maintain that no longer changes with the
others.

The better option is to ask for it in core, in a form that any recipe can use.
The button's `color` is an example. The tile needs a colour for the bid and
another for the offer, but core calls them negative and positive, so a button
that deletes something can be negative too.

## Tokens for the product domain

Core's tokens are named for roles such as positive and negative, and don't
mention prices. A recipe token gives one of those values a name from the product
domain, so the recipe's styles say what the colour is for.

### A recipe's colours come from core

When the mid price moves, it changes colour and shows a triangle for the
direction. Each has a token for a rise and another for a fall, named after the
component and then what it's for.

{% example "lit-design-system/part-5/styles/price-tile.js" %}

Like the button's, this module is generated from the token definitions. The
colours are core's text colours, so they work in light and dark, and they change
when core's do. Core has nothing for the direction of a price, so the triangles
are the tile's own.

The tile compares each new mid price with the last one to choose which to show.

{% example "lit-design-system/part-5/03-price-tile-change.js", "change" %}

Text in the typography component inherits its colour, so the tile can set it
from outside. The bid and offer don't need tokens here, as they're in buttons
that already have the right colours.

### Each recipe has its own tokens

An order book shows its bids and offers as text, so it has tokens for them, such
as `--order-book-bid-text`. That takes its value from
`--ds-color-text-negative`, the same as `--price-tile-down-text`.

They're separate because they mean different things. The colour of a bid can
change in the order book without affecting a falling price in the tile.

## Moving a component into the design system

Many recipes stay in the feature they were created for. Moving one gives it more
consumers, so each change needs more care and has to wait for a release. That's
only worth it when other teams get something from it.

### A recipe moves when another team needs it

The tile is ready to move when a second team needs it. Ideally it has also been
proven in production in the first feature, as problems found there are easier to
fix before other teams depend on it.

If the second team needs something slightly different, that's worth settling
before the move. A tile without a spread might be an option on the same recipe,
but one that also takes an order size is a different component.

This is a lower bar than core has. A recipe in the trading package only affects
the teams that use it, and core doesn't change to make room for it.

### The code stays the same

The tile already follows core's naming conventions, uses only core's public API
and knows nothing about the feature around it. Its class, define module and
token definitions move into `@ds/trading` as they are, and the feature changes
one import.

{% exampleDiff "lit-design-system/part-5/02-feature.js", "lit-design-system/part-5/04-feature-with-package.js" %}

What the move adds is around the code. The tile gets stories, documentation and
an entry in the element manifest, along with
[the same tests as core's components](/blog/building-and-testing-a-web-component-library/).
It also needs a team to look after it, which is often the one that created it.

## What's next

The next post covers who looks after each part of the system, and how to release
changes without breaking the features that use it.
