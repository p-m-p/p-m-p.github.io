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
Event handlers, rendering, timers and network messages all take their turn.
While one task runs, everything else waits, including the response to someone
pressing a button.

The browser decides which task runs next, but it can't tell which of the page's
own work matters most. Recording analytics can wait, but responding to the
person using the page can't. The [Prioritized Task Scheduling
API][scheduling-api] lets a page tell the browser, with `scheduler.yield()`,
`scheduler.postTask()` and `TaskController`.

In a trading app, a profit and loss (P&L) report
[micro-frontend](/blog/ports-and-adapters-for-micro-frontends/) might convert,
group and total thousands of trades whenever someone changes how it's displayed,
then render the results as a chart and a grid.

## Yielding to the browser

A task can't be interrupted, so the browser can't paint or respond to input
while it runs. [Interaction to Next Paint][inp] (INP) measures how long an
interaction waits for the next frame the browser paints.

The report asks a worker for the updated data, so working it out doesn't block
the main thread. Rendering the chart and the grid has to happen on the main
thread, and rendering both in one task holds up painting and input until both
are done.

[`scheduler.yield()`][yield] ends the current task and continues the rest of the
function in a new one. Yielding between the chart and the grid lets the browser
handle input and paint the chart before the grid renders.

{% example "prioritising-main-thread-work-with-the-scheduler-api/01-yielding-to-the-browser.js", "report" %}

The continuation goes ahead of other tasks with the same priority, rather than
joining the back of the queue, so the grid doesn't fall behind other work.

## Giving work a priority

[`scheduler.postTask()`][post-task] runs a task with one of three priorities:

- **`user-blocking`:** work the user is waiting for before they can carry on
- **`user-visible`:** work the user will see, like rendering the report. It's
  the default
- **`background`:** work nobody is waiting for, like telemetry

{% example "prioritising-main-thread-work-with-the-scheduler-api/02-giving-work-a-priority.js", "priority" %}

A task's priority carries on through `scheduler.yield()`, so a background task
that yields stays in the background.

## Cancelling work and changing its priority

[`TaskController`][task-controller] gives posted tasks a signal, to abort them
or change their priority while they wait or run.

Choosing another option before the report has rendered makes it out of date.
Aborting the render stops it at its next yield. If the worker's data for the
earlier options arrives after that, its render never starts.

{% exampleDiff "prioritising-main-thread-work-with-the-scheduler-api/01-yielding-to-the-browser.js", "prioritising-main-thread-work-with-the-scheduler-api/03-cancelling-and-changing-priority.js", "report" %}

While the tab is hidden, nobody can see the report, so it renders in the
background. Switching back to the tab raises its priority, including for a
render that's already running.

## Browser support

Chrome and Edge support `scheduler.postTask()` and `TaskController` from version
94, and `scheduler.yield()` from version 129. Firefox supports all three from
version 142. Safari supports none of them yet.

Without the API, `setTimeout` still lets input run, but nothing has a priority
or can be aborted. Browsers also wait at least 4ms before running nested
timeouts, so yielding often with `setTimeout` slows the work down.

{% example "prioritising-main-thread-work-with-the-scheduler-api/04-browser-support.js", "fallback" %}

[scheduling-api]:
  https://developer.mozilla.org/en-US/docs/Web/API/Prioritized_Task_Scheduling_API
[inp]: https://web.dev/articles/inp
[yield]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield
[post-task]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/postTask
[task-controller]:
  https://developer.mozilla.org/en-US/docs/Web/API/TaskController
