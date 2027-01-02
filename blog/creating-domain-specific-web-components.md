---
title: Creating domain-specific web components
description:
  A domain-specific web component, such as a price tile, puts a design system's
  buttons, cards and typography together for one area of a product. It takes its
  data as properties, has design tokens of its own, and can be shared when other
  teams need it.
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

A design system has buttons, cards and typography, but nothing that shows a
price. A feature that needs a price tile creates one from those components, with
input from design. The tile is a
[recipe](/blog/what-belongs-in-a-design-system/): it adds what's specific to
trading, and leaves everything else to the design system.

The feature is the best place to create it. The tile will change often while the
team finds out what it needs, and there it can change without a release of the
design system.

## Putting a design system's components together

The tile shows an instrument's mid price, with a button for the bid, a button
for the offer and the spread between them. The design system already has a
component for each of those, so the tile gets their styles, focus handling and
accessibility without any code of its own.

### A recipe only styles its own layout

The tile decides which components to use, which options to set and where they
go.

{% example "lit-design-system/part-5/01-price-tile.ts", "layout" %}

The only styles are for the grid that puts the two prices side by side, with a
gap that comes from the design system's spacing. The card looks after its
padding and the buttons look after their colours, so a change to either one
reaches the tile as well.

### Data comes in as properties and choices go out as events

The tile doesn't fetch prices or open order entry, even though only one feature
uses it. Choosing a price dispatches an event that says which side was chosen
and at what price, and the module declares the event's type for the features
that listen to it.

{% example "lit-design-system/part-5/01-price-tile.ts", "event" %}

The feature connects the tile to its own price feed, and decides what happens
next.

{% example "lit-design-system/part-5/02-feature.ts" %}

Keeping the two apart makes the tile easier to test, as a test can set a price
and doesn't need a feed. It's also what lets the tile move out of the feature
later without being rewritten.

### Missing options are added to the design system

Sometimes a recipe needs something that the design system's components don't do.
Working around it, by copying the button or restyling it through a CSS part,
leaves the team with a button to maintain that no longer changes with the
others.

The better option is to ask for it in the design system, in a form that any team
can use. The button's `color` is an example. The tile needs a colour for the bid
and another for the offer, but the button calls them negative and positive, so a
button that deletes something can be negative too.

## Tokens for the product domain

A design system's tokens are named for roles such as positive and negative, and
don't mention prices. A recipe token gives one of those values a name from the
product domain, so the recipe's styles say what the colour is for.

### A recipe's colours come from the design system

When the mid price moves, it changes colour and shows a triangle for the
direction. Each has a token for a rise and another for a fall, named after the
component and then what it's for.

{% example "lit-design-system/part-5/styles/price-tile.ts" %}

This module is
[generated from the token definitions](/blog/bundling-lit-design-tokens/). The
colours are the design system's text colours, so they work in light and dark,
and they change when those do. The design system has nothing for the direction
of a price, so the triangles are the tile's own.

The tile compares each new mid price with the last one to choose which to show.

{% example "lit-design-system/part-5/03-price-tile-change.ts", "change" %}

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

This is a lower bar than a button or a card has to meet. Recipes have a package
of their own, so a new one only affects the teams that use it.

### The code stays the same

The tile already follows the design system's naming conventions, uses only its
public API and knows nothing about the feature around it. Its class and define
module move into the recipes package, `trading`, and its token definitions move
in with the rest of the system's. All of it stays the same, and the feature
changes one import.

{% exampleDiff "lit-design-system/part-5/02-feature.ts", "lit-design-system/part-5/04-feature-with-package.ts" %}

What the move adds is around the code. The tile gets stories, documentation and
an entry in the
[element manifest](/blog/designing-a-public-api-for-web-components/#the-element-manifest-records-whats-public),
along with
[the same tests as every other component](/blog/building-and-testing-a-web-component-library/).
It also needs a team to look after it, which is often the one that created it.

## What's next

The next post covers maintaining a design system that several teams depend on,
starting with who looks after the core components and who looks after the
recipes. It then follows a change from its review to its release, with semantic
versioning and deprecations that give teams time to move before anything is
removed.
