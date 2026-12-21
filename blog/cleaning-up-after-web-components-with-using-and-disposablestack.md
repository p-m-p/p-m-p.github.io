---
title: Cleaning up after web components with using and DisposableStack
description:
  Custom elements that subscribe, listen and schedule work have to undo all of
  it when they're removed. DisposableStack, disposable resources and using make
  that cleanup part of setup, even when setup fails partway.
date: 2026-12-20
draft: true
tags:
  - posts
  - web components
  - javascript
---

A custom element often connects to things outside itself. It subscribes to a
stream of data, listens for events on the window, or schedules work for a later
frame. When the element is removed from the page, it has to let go of all of
them, or they carry on running for an element nobody can see.

Take a price ticker in a trading app. It shows the latest price for an
instrument, streamed over a WebSocket. Prices can arrive faster than the screen
updates, so it renders only the latest one, once a frame. It also shows the
price as stale while the connection is down.

## Cleaning up on disconnect

The usual place to let go is `disconnectedCallback`. Every resource the element
sets up in `connectedCallback` gets a field, so `disconnectedCallback` can find
it again and clean it up.

{% example "cleaning-up-after-web-components-with-using-and-disposablestack/01-cleaning-up-on-disconnect.js", "ticker" %}

The two callbacks have to mirror each other line by line. Adding a resource
means changing both, and forgetting the second change isn't obvious. A forgotten
listener on the window keeps the element in memory after it's removed, and a
forgotten subscription keeps its socket open.

## Collecting cleanup in a DisposableStack

A [`DisposableStack`][disposable-stack] collects cleanup as it goes, so each
resource registers its cleanup where it's set up. Disposing the stack runs them
all, in the reverse order they were added, so the last thing set up is the first
to go.

- [`defer()`][defer] adds a function to call
- [`adopt()`][adopt] adds a value with the function that cleans it up, and
  returns the value

The ticker adds cancelling the next frame first, so it runs last, after nothing
can schedule another. Then it adopts the controller for its window listeners,
and defers the function that unsubscribes from the prices.
`disconnectedCallback` only has to dispose the stack.

{% exampleDiff "cleaning-up-after-web-components-with-using-and-disposablestack/01-cleaning-up-on-disconnect.js", "cleaning-up-after-web-components-with-using-and-disposablestack/02-disposable-stack.js", "ticker" %}

A stack can only be disposed once, so the ticker creates a new one each time
it's connected.

## Making resources disposable

An object with a [`Symbol.dispose`][symbol-dispose] method knows how to clean
itself up. If the price subscription returns one, rather than a function to
unsubscribe, the ticker can add it to the stack with [`use()`][use].

{% exampleDiff "cleaning-up-after-web-components-with-using-and-disposablestack/02-disposable-stack.js", "cleaning-up-after-web-components-with-using-and-disposablestack/03-disposable-resources.js", "ticker" %}

## Cleaning up when setup fails

If subscribing throws, the window listeners added before it stay until the
element is removed, because only `disconnectedCallback` disposes the stack.
Until then, the ticker is half set up, watching the network for a price feed it
never subscribed to.

A [`using`][using] declaration disposes its value when the block it's declared
in exits, whether it returns or throws. The ticker declares its stack with
`using`, so a step that throws disposes everything set up before it. Once every
step has succeeded, [`move()`][move] hands the resources over to a new stack for
the element to keep, and leaves the declared one empty, so exiting the function
disposes nothing.

{% exampleDiff "cleaning-up-after-web-components-with-using-and-disposablestack/03-disposable-resources.js", "cleaning-up-after-web-components-with-using-and-disposablestack/04-using.js", "ticker" %}

Cleanup that has to wait for something, like closing a connection gracefully,
uses [`AsyncDisposableStack`][async-disposable-stack] and `await using` in the
same way, with a `Symbol.asyncDispose` method that returns a promise.

[disposable-stack]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack
[defer]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/defer
[adopt]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/adopt
[use]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/use
[move]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DisposableStack/move
[symbol-dispose]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/dispose
[using]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/using
[async-disposable-stack]:
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncDisposableStack
