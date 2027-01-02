---
title: Maintaining and releasing a design system
description:
  A design system that several teams depend on needs clear ownership, reviews
  and releases. Semantic versioning tells teams what each release means for
  them, and deprecations give them time to move before part of a component's API
  is removed.
draft: true
date: 2026-12-29
tags:
  - posts
  - web components
  - design systems
  - architecture
series:
  name: Building a design system with web components
  part: 6
---

Features across a product depend on its design system, so each change reaches
teams who have their own work to do and their own release schedules. Maintaining
the design system needs clear governance, which sets out who decides on a
change, and a release process that lets teams upgrade when it suits them.

## Design system governance

Governance covers who decides what goes into a design system and who reviews
changes to it. It's shared between the core owners, who are the designers and
engineers responsible for the core components and tokens, and the product teams
who use them.

### Changes to core components are agreed before they're built

Every feature depends on the core components, so a change to one affects every
product team. Anyone can propose a change, and most proposals are for something
that one recipe needs, such as a new option for the button.

The core owners and the product teams decide whether the product needs it,
whether there's already something that does the job, and what a version for
every team looks like. They also settle how the change fits the component's
[public API](/blog/designing-a-public-api-for-web-components/). A new token goes
through the same process, as its name is public API too. Whoever builds the
change, the core owners maintain it afterwards.

### Product teams develop recipes with the core owners

Product teams know how the [recipes](/blog/what-belongs-in-a-design-system/) for
their product domain should behave, so they design and develop them, and make
most of the changes. Involving the core owners from the start keeps a recipe
such as a price tile consistent with the rest of the product, and shows when two
teams are creating the same thing.

The core owners review the recipe's design, its accessibility, its public API
and how it uses the core components. The
[interaction, visual and accessibility tests](/blog/building-and-testing-a-web-component-library/)
run before a review, which leaves the reviewers with the decisions that need a
person, such as whether the name of an option is clear.

## Releasing a new version

With the core components and the recipes in separate packages, such as `core`
and `trading`, a change to the price tile doesn't need a new version of the
button. Small, frequent releases are easier to adopt than large ones, as there's
less to check and it's clear which change caused a problem.

### The version number says what consumers have to do

Each package uses [semantic versioning](https://semver.org/), based on its
public API:

- **Patch:** a fix. Consumers don't have to do anything.
- **Minor:** something new, such as a slot or a component. Consumers can use it
  when they want to.
- **Major:** something has been removed or renamed, or a default has changed.
  Consumers may have to change their code.

A new shade or a change in spacing doesn't break any code, but teams will notice
it. It goes in a minor version, and the changelog says which components look
different.

### Each app chooses when to update

Publishing a new version to the registry doesn't change any app. Each team
updates when they're ready, and tests their features with the new version before
releasing it. The core components can be updated separately from the recipes,
which
[work with any later minor version](/blog/defining-and-loading-web-components/)
of `core`, so a fix to the button doesn't have to wait for a new version of the
price tile.

## Removing something from the public API

Removing or renaming part of a component's public API breaks the features that
use it, so it's done in steps. The new name is added first and the old one is
deprecated, then the old one is removed in a major version once teams have had
time to move.

### The new name is added before the old one goes

In this example, a link has a `start-icon` slot, where the button and the input
both have `icon`. Renaming the slot would remove the icon from every link that
uses the old name, so the link supports both. The `icon` slot has the old slot
as its fallback content, so a link that still uses `start-icon` looks the same.

{% exampleDiff "lit-design-system/part-6/01-link.ts", "lit-design-system/part-6/02-link-icon.ts", "class" %}

This only adds to the API, so it goes out in a minor version. The same approach
works for a token, with the old name as the fallback for the new one.

### A deprecation says what to use instead

The old slot is now deprecated, which means that it still works but is going to
be removed. The comment on the class puts that in the documentation, and the
changelog tells teams what to change and how long they have.

{% example "lit-design-system/part-6/03-changelog.md" %}

Searching the product's code for `start-icon` finds the features that still use
it. The change is often small enough for the core owners to send each of them a
pull request.

### Breaking changes wait for a major version

The next major version removes what has been deprecated. When that's all it
changes, an app that has already moved to the new names can upgrade to it
without changing any code.

The recipes are released first, with support for both major versions of `core`,
so each app can update when it's ready.

Micro-frontends on the same page may not be able to move together.
[Scoped custom element registries](/blog/isolating-micro-frontends-with-scoped-custom-element-registries/)
let them use different major versions while they do, but the page downloads
both, so it should be back on one as soon as the last team has moved.

## Wrapping up

Core components and recipes make up a design system, and features use them to
bring data and behaviour to a product. Governance keeps the components
consistent as the product changes, and a public API that's written down and
tested makes them safe to change. With small releases, and time to move away
from anything that's deprecated, teams can upgrade to a new version as part of
their normal work.
