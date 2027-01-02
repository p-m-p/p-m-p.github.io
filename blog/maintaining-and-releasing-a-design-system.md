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

A design system is never finished. Designs change, teams need components that it
doesn't have, and names that made sense at first stop matching the rest. Every
change reaches features owned by other teams, who have their own work to do and
their own release dates.

Keeping it useful takes agreement on who can change what, and releases that
teams can take without setting time aside for them.

## Who looks after each part

The system has two layers: core components such as buttons, and
[recipes](/blog/what-belongs-in-a-design-system/), which put them together for a
product domain. They're looked after differently, because a change to each one
reaches a different number of teams.

### One team owns the core components

Every feature depends on the core components, so one team is responsible for
them: the design system team, with designers as well as engineers. Other teams
can propose a change or write it themselves, but the design system team decides
whether it belongs there and maintains it afterwards.

Most requests are for something that one recipe needs, such as a new option for
the button. That usually starts with the designers, who decide whether the
product needs it, whether the system already has something that does the job,
and what the general version is. Engineers then work out with them how it fits
the component's public API, before anyone builds it.

A new token gets the same review as a new component, as its name is public API
too. A colour that's only a shade away from an existing one makes both harder to
choose between.

### Product teams develop recipes with oversight

The people who work on trading know how a recipe such as a price tile should
behave, so they develop it and make most of the changes to it. They don't do
that alone, as a recipe in the system is used by other teams and has to fit with
everything else in it.

Design and the design system team oversee the work and review each change.
Designers check that the recipe is consistent with the rest of the product. The
design system team checks its accessibility, its public API and how it uses the
core components, and can see when two teams are creating the same thing.

### Automated checks come before a review

A pull request already runs the
[interaction, visual and accessibility tests](/blog/building-and-testing-a-web-component-library/),
and shows any change to the
[element manifest](/blog/designing-a-public-api-for-web-components/#the-element-manifest-records-whats-public),
which lists each component's public API. Naming conventions can be checked from
the manifest as well, by comparing the slots and events in it with a list of the
names that components share.

That leaves the reviewers with the decisions that need a person, such as whether
a new option is general enough for every team.

## Releasing a new version

The core components and the recipes are separate packages, `core` and `trading`,
so a change to the price tile doesn't need a new version of the button. Small,
frequent releases are easier to take than large ones, as there's less to check
and it's clear which change caused a problem.

### The version number says what consumers have to do

Both packages use [semantic versioning](https://semver.org/), based on their
public API:

- **Patch:** a fix. Consumers don't have to do anything.
- **Minor:** something new, such as a slot or a component. Consumers can use it
  when they want to.
- **Major:** something has been removed or renamed. Consumers may have to change
  their code.

A new shade or a change in spacing doesn't break any code, but teams will notice
it. It goes in a minor version, and the changelog says which components look
different.

### Each app chooses when to update

Publishing a version doesn't change any app. The package goes to npm and the
CDN, and each app moves to it by changing the version in its `package.json` or
import map.

{% exampleDiff "lit-design-system/part-6/01-import-map.html", "lit-design-system/part-6/02-import-map-update.html" %}

The recipes stay on the version they were. Their peer dependency on `core` is
`^1.4.0`, which accepts any later minor version, so only the app has to change.

If something goes wrong, the app goes back to the previous version in the same
way. Published versions are never changed or taken down, so it's always there to
go back to.

## Removing something from the public API

Suppose the design system's link was first released with a `start-icon` slot,
while the button and the input both have `icon`. The link should match them, but
renaming its slot would remove the icon from every link that uses the old name.

### The new name is added before the old one goes

The link can support both names. The `icon` slot has the old slot as its
fallback content, so a link that still uses `start-icon` looks the same.

{% exampleDiff "lit-design-system/part-6/03-link.ts", "lit-design-system/part-6/04-link-icon.ts", "class" %}

This only adds to the API, so it goes out in a minor version. The same approach
works for a token, with the old name as the fallback for the new one.

### A deprecation says what to use instead

The old slot is now deprecated: it works, but it's going to be removed. The
comment on the class puts that in the documentation, and the changelog tells
teams what to change and how long they have.

{% example "lit-design-system/part-6/05-changelog.md" %}

A changelog is easy to miss, so the design system team also needs to know who
still uses the old name. Searching the product's code for `start-icon` finds
them, and the change is often small enough to send each team as a pull request.

### Breaking changes wait for a major version

The next major version removes everything that has been deprecated, and nothing
else. An app that has already moved to the new names can take it without
changing any code.

The recipes have to move first. Each one is tested with the new version of
`core`, then the recipes package has a release that accepts both.

```json
"peerDependencies": {
  "@ds/core": "^1.5.0 || ^2.0.0"
}
```

Micro-frontends on the same page may not be able to move together.
[Scoped custom element registries](/blog/isolating-micro-frontends-with-scoped-custom-element-registries/)
let them use different major versions while they do, but the page downloads
both, so it should be back on one as soon as the last team has moved.

## Wrapping up

A design system is measured by what teams can build with it, not by how many
components it has. The core components stay general, so they can be relied on
everywhere. Recipes hold what's specific to the product, and only join the
system when more than one team needs them. Features bring the data and
behaviour, and stay with the teams that own them.

The core components and the recipes have a public API that's written down and
tested, which is what makes them safe to change. Teams can then take a new
version as a matter of routine, and the system can keep up with the product it's
for.
