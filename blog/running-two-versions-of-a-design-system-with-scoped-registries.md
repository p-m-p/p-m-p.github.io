---
title: Running two versions of a design system with scoped registries
description:
  Scoped custom element registries give each micro-frontend its own registry, so
  two versions of a design system's web components can run on one page and teams
  can upgrade on their own schedule.
date: 2026-12-10
draft: true
tags:
  - posts
  - web components
  - lit
  - typescript
  - architecture
---

A page has one custom element registry, and a tag name can only be defined in it
once. For a design system built with web components, that means every part of
the page has to use the same version of it. When several teams' micro-frontends
share a page, upgrading the design system becomes a release they all have to
make together.

Scoped custom element registries remove that limit. A shadow root can have a
registry of its own, so two micro-frontends can each define `<ds-button>` from a
different version of the design system. They're supported in Chrome and Edge
146, Safari 26 and Firefox 159, which makes them Baseline newly available.

## One registry for the page

When a second micro-frontend defines an element that's already defined,
`customElements.define` throws. The usual workarounds each have a cost:

- **Checking before defining:** guarding `define` with `customElements.get`
  stops the error, but the first micro-frontend to load decides the version
  everyone gets. A micro-frontend built against version 3 can end up running
  version 2 without any error.
- **Putting the version in the tag name:** `<ds-button-v3>` doesn't clash, but
  every selector, style and test that refers to the element has to change with
  each major version.
- **Pinning one version for the page:** the shell decides the version and every
  micro-frontend upgrades with it. That's the coupling between teams that
  micro-frontends are meant to remove.

## A registry for each micro-frontend

With scoped registries, each micro-frontend creates a registry, defines the
design system's elements in it, and attaches its shadow root with that registry.
Elements in the shadow root are looked up in the micro-frontend's registry
instead of the global one.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/01-a-registry-per-micro-frontend.ts" %}

Each micro-frontend bundles the version of the design system in its own
`package.json`, so one micro-frontend can be on version 2 and the other on
version 3. The same tag name in each shadow root is a different class.

For this to work, the design system can't define its elements as a side effect
of being imported. It exports a function that defines them in a registry it's
given, and uses the global registry when it's given none, for apps that don't
need scoping.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/02-defining-elements-in-a-registry.ts" %}

A scoped registry doesn't fall back to the global one. If the shell defines an
element globally, a micro-frontend that renders it has to define it in its own
registry too. That's the point of the isolation, but it means every element a
micro-frontend renders is a dependency it declares.

## Passing the registry on

The design system's components need a change too. A shadow root uses the global
registry unless it's given one, and that includes the shadow roots the design
system's own components attach.

A select that renders an icon in its shadow root is a good example. When the
select is defined in a micro-frontend's registry, the icon has to come from the
same registry. If the select attaches its shadow root without one, the icon
looks for a global definition, doesn't find it, and never renders.

Every element knows the registry it was defined from, in its
`customElementRegistry` property. The design system's base class passes it on
when it attaches the shadow root.

Lit needs one more step, as the version current at the time of writing doesn't
support scoped registries itself. Lit renders a template by cloning it with
`document.importNode`, which creates elements from the global registry. Its
`creationScope` render option replaces that, so the base class clones templates
with the component's registry too.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/03-passing-the-registry-on.ts" %}

Components extend the base class, and the elements in their templates come from
the registry they were defined in, whichever micro-frontend that is.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/04-passing-the-registry-on.ts" %}

The same applies to elements a component creates in code.
`document.createElement` uses the global registry, so components pass theirs:
`document.createElement("ds-icon", { customElementRegistry })`.

## Rendering on the server

A micro-frontend rendered on the server uses declarative shadow DOM. The
`shadowrootcustomelementregistry` attribute marks the shadow root as one that
gets a scoped registry, and leaves its elements undefined until it has one.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/05-server-rendering-into-a-scoped-registry.html" %}

The micro-frontend's script creates the registry and calls `initialize` with the
shadow root, which upgrades the elements already in it.

{% example "running-two-versions-of-a-design-system-with-scoped-registries/06-server-rendering-into-a-scoped-registry.ts" %}

## What scoping doesn't isolate

Registries isolate the elements, but not everything a design system depends on.

**Design tokens:** CSS custom properties inherit through shadow roots. If
version 3 renames a token or changes what it means, the two versions read the
same properties from the page differently. Each micro-frontend should set its
own version's tokens on its host element, rather than both relying on the
page's.

**Download size:** two versions of the design system are twice the JavaScript.
That's a fair price while teams migrate, but not one to pay for good.

That's the way to think about scoped registries for a design system: they make a
major version a migration each team makes when it's ready, rather than a release
every team has to make on the same day. Once every micro-frontend is on the new
version, the page should be back to one.
