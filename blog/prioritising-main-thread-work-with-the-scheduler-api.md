---
title: Prioritising main thread work with the Scheduler API
description:
  Everything on a page shares the browser's main thread. The Scheduler API lets
  a page put what the user is waiting for first, by yielding to them, giving its
  work a priority, and cancelling work that's out of date.
date: 2026-12-15
draft: true
tags:
  - posts
  - performance
  - javascript
---

Everything a page does runs on the browser's main thread, one task at a time.
Event handlers, rendering, timers and messages from a WebSocket all take their
turn. The browser decides which task runs next, but it can't tell which of the
page's own work matters most. On a trading screen, submitting a bid matters more
than recording telemetry, and both share the thread with a stream of prices.

The [Prioritized Task Scheduling API][scheduling-api] lets a page tell the
browser. In this post we'll look at `scheduler.yield()`, `scheduler.postTask()`
and `TaskController`, using an order ticket like the one from the
[hexagonal architecture series](/blog/ports-and-adapters-for-micro-frontends/)
as the example.

## Yielding after feedback

A task can't be interrupted, so the browser can't paint while an event handler
runs. When a handler does slow work after updating the page, the update waits
for it. [Interaction to Next Paint][inp] (INP) measures that wait, from the
interaction to the next frame the browser paints.

[`scheduler.yield()`][yield] ends the current task and continues the rest of the
function in a new one. Yielding after the visible update lets the browser paint
it before the slow work carries on.

{% example "prioritising-main-thread-work-with-the-scheduler-api/01-yielding-after-feedback.js", "feedback" %}

Pressing the bid button, whether with a pointer, a keyboard or assistive
technology, disables it and shows that the bid is submitting. The trader sees
that straight away, and the bid is checked and sent after the paint. The
continuation goes ahead of other tasks with the same priority, rather than
joining the back of the queue.

## Giving work a priority

[`scheduler.postTask()`][post-task] runs a task with one of three priorities:

- **`user-blocking`:** work the user is waiting for, like checking and sending a
  bid
- **`user-visible`:** work the user will see but isn't waiting on, like
  rendering prices. It's the default
- **`background`:** work nobody is waiting for, like telemetry

{% example "prioritising-main-thread-work-with-the-scheduler-api/02-giving-work-a-priority.js", "priority" %}

A task's priority carries on through `scheduler.yield()`, so a background task
that yields stays in the background.

## Cancelling work and changing its priority

[`TaskController`][task-controller] gives posted tasks a signal, to abort them
or change their priority while they wait or run.

A risk panel recalculates the exposure when prices change. When new prices
arrive before a recalculation finishes, its result is already out of date.
Aborting it stops it at its next yield, and a new recalculation starts with the
latest prices.

{% example "prioritising-main-thread-work-with-the-scheduler-api/03-cancelling-and-changing-priority.js", "cancel" %}

While the panel is collapsed, nobody can see the result, so the recalculation
runs in the background. Opening the panel raises its priority, including for a
recalculation that's already running.

Calculations like this can also move off the main thread to a worker, like the
[SharedWorker that shares a WebSocket connection](/blog/shared-worker-websocket-connections/)
between tabs.

## Measuring the difference

The [Long Animation Frames API][loaf] reports frames that took longer than 50ms,
with the scripts that ran in them. [Event Timing][event-timing] reports slow
interactions, with the input delay. Reporting both through order entry's
[telemetry port](/blog/asserting-on-telemetry-in-micro-frontend-tests/) shows
where the time goes for real traders, not just on a developer's machine.

{% example "prioritising-main-thread-work-with-the-scheduler-api/04-measuring-the-difference.js", "measure" %}

## Browser support

Chrome and Edge support `scheduler.postTask()` and `TaskController` from version
94, and `scheduler.yield()` from version 129. Firefox supports all three from
version 142. Safari supports none of them yet.

Without the API, `setTimeout` still lets input run, but nothing has a priority
or can be aborted. Browsers also wait at least 4ms before running nested
timeouts, so yielding often with `setTimeout` slows the work down.

{% example "prioritising-main-thread-work-with-the-scheduler-api/05-browser-support.js", "fallback" %}

Long Animation Frames is only in Chromium browsers. Event Timing is in all
three.

[scheduling-api]:
  https://developer.mozilla.org/en-US/docs/Web/API/Prioritized_Task_Scheduling_API
[inp]: https://web.dev/articles/inp
[yield]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield
[post-task]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/postTask
[task-controller]:
  https://developer.mozilla.org/en-US/docs/Web/API/TaskController
[loaf]:
  https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing
[event-timing]:
  https://developer.mozilla.org/en-US/docs/Web/API/PerformanceEventTiming
