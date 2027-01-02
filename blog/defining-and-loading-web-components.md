---
title: Defining and loading web components
description:
  Custom elements only work once their code has loaded and their tags are
  defined. Separate modules for a component's class and its definition let one
  import bring in everything it's made from, with an import map or a bundler.
draft: true
date: 2026-12-27
tags:
  - posts
  - web components
  - design systems
  - lit
  - architecture
series:
  name: Building a design system with web components
  part: 2
---

Custom elements let a feature use a design system's components as HTML tags,
whichever framework it's written with. A tag only works once the component's
code has loaded and the tag has been defined. Until then the browser treats it
as an unknown element, and it doesn't report an error.

Some components are made from others. A price tile for trading is a
[recipe](/blog/what-belongs-in-a-design-system/), made from a card, typography
and buttons, which have to be loaded and defined too. A feature that shows the
tile shouldn't need to know about any of them, or have to change when the tile
starts using another.

## Defining components

The examples use two packages, `core` for core components such as the button,
and `trading` for the recipes. The components are custom elements built with
[Lit](https://lit.dev/), a small library that handles their properties and
rendering. They're written in TypeScript and published as JavaScript, which is
why the imports end in `.js`. Each one needs a tag, which it gets when its class
is passed to `customElements.define`.

### Each component has a class module and a define module

One module can hold a component's class and define it too, but then nobody can
import the class without also defining the tag for the whole page. Separate
modules avoid that. The class module exports the class, which holds its own tag
name, and doesn't define anything.

{% example "lit-design-system/part-2/01-button-class.ts" %}

The define module imports the class and defines it with that name. It also
declares the tag, so TypeScript knows that `ds-button` is a `Button` when a
feature queries for one.

{% example "lit-design-system/part-2/02-define-button.ts" %}

A feature that needs a button imports the define module. The class module is for
anything that needs control over the definition, such as a micro-frontend with
its own element registry.

### A recipe defines the components it uses

The price tile's class has tags such as `ds-button` in its template, but doesn't
import the components behind them. Its define module does that, before it
defines the tile.

{% example "lit-design-system/part-2/03-define-price-tile.ts" %}

A module only runs once on a page, so the button is loaded and defined once,
even when an order entry form and a price ticker import it as well.

The feature then has one import for the tile, and everything inside it works.

{% example "lit-design-system/part-2/04-using-the-tile.html" %}

If the tile starts using a badge, its define module imports the badge and the
feature stays the same.

## Loading the packages

Each package should be published with its imports left in place, instead of
having its dependencies bundled in. The recipes package lists `core` and Lit as
peer dependencies, so the app provides them and chooses the version of each.

{% example "lit-design-system/part-2/05-recipes-package.json" %}

If the recipes came with their own copy of `core`, the page would download the
button twice. Only the first copy to load would define `ds-button`, so the tile
might be given a different version of the button from the one it was built with.

How the app provides the packages depends on whether it has a build. The imports
in its features are the same either way.

### An import map for pages without a build

A browser can't load `@ds/core/define/button.js` by itself, as it's a name and
not a URL. An
[import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)
in the page tells it where each package is, and which version to use.

{% example "lit-design-system/part-2/06-import-map.html" %}

The map only says where the modules are, and nothing is loaded until a feature
imports it. A new release of `core` is a change to the page, and every recipe
and feature on it gets the new version. That suits a page rendered by a server
with no JavaScript build, or one made up of several micro-frontends.

Micro-frontends that release separately sometimes need different versions of
`core` on the same page.
[Scoped custom element registries](/blog/isolating-micro-frontends-with-scoped-custom-element-registries/)
allow that, with each micro-frontend importing the class modules and defining
them in a registry of its own.

### A bundler for apps with their own build

An app with a build step installs the packages from a package registry, and its
`package.json` takes the place of the map.

{% example "lit-design-system/part-2/07-app-package.json" %}

The bundler follows the imports and includes only the components that the app
uses. It also combines them into fewer files, where a page with an import map
requests every module separately.

### One stylesheet for the design tokens

The components take their colours, spacing and type from the design tokens,
which are custom properties set on the root of the page. The `core` package
includes them as a stylesheet, and the page loads it once for every component.

{% example "lit-design-system/part-2/08-core-stylesheet.html" %}

An app with a bundler imports `@ds/core/variables.css` instead. Either way, the
stylesheet and the components come from the same version of the package, so
every token that a component uses has a value.

## What's next

The next post designs the public API of a component, using the button as an
example. It covers when to use an attribute, a slot, an event or a custom
property, and how much control each of them gives to consumers. It also looks at
keeping names consistent across components, and at which changes to an API are
breaking.
