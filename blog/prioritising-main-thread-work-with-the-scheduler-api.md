---
title: Prioritising main thread work with the Scheduler API
description:
  The Scheduler API lets a page put what the user is waiting for first, by
  breaking up long tasks, giving work a priority, and cancelling work that's out
  of date.
date: 2026-12-19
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

This matters most on pages that work through a lot of data. Take a profit and
loss (P&L) report in a trading app, built as a
[micro-frontend](/blog/ports-and-adapters-for-micro-frontends/). When someone
changes how the report is grouped, or the currency it's shown in, it converts,
groups and totals thousands of trades, then renders the results as a chart and a
grid. They expect to see the new report straight away, and the rest of the page
to keep responding while it renders.

## Yielding to the browser

Converting, grouping and totalling the trades doesn't need the page, so the
report runs it in a worker, off the main thread. Rendering can't move, though.
The chart and the grid both have to be rendered on the main thread, and
rendering them in one task holds up painting and input until both are done.
Anything someone does in the meantime, like choosing another option or entering
an order elsewhere in the app, waits for the render to finish. [Interaction to
Next Paint][inp] (INP) measures that wait, from the interaction to the next
frame the browser paints.

Splitting the render into smaller tasks gives the browser a chance to respond in
between. [`scheduler.yield()`][yield] does that, ending the current task and
continuing the rest of the function in a new one. Calling it once the chart has
rendered lets the browser handle any waiting input and paint the chart before
the grid renders.

{% example "prioritising-main-thread-work-with-the-scheduler-api/01-yielding-to-the-browser.js", "report" %}

The continuation goes ahead of other tasks with the same priority, rather than
joining the back of the queue, so the grid doesn't fall behind other work.

## Giving work a priority

Not everything the report does is for the person looking at it. It also records
which options people choose, so its developers can see how it's used. Nobody is
waiting for that, so it shouldn't compete with rendering the report.

[`scheduler.postTask()`][post-task] runs a task with one of three priorities:

- **`user-blocking`:** work the user is waiting for before they can carry on
- **`user-visible`:** work the user will see, like rendering the report. It's
  the default
- **`background`:** work nobody is waiting for, like telemetry

Recording the options is background work, so the report posts it as a background
task. The browser runs it after more important work, like rendering the report.

{% example "prioritising-main-thread-work-with-the-scheduler-api/02-giving-work-a-priority.js", "priority" %}

A task's priority carries on through `scheduler.yield()`, so a background task
that yields stays in the background.

Some work's priority changes while it waits or runs. While someone is entering
an order, getting it in matters more than the report, so the report's render can
drop to background until they're done.

[`TaskController`][task-controller] gives posted tasks a [signal][task-signal]
that can change their priority. When focus moves into the order entry form, the
report drops its render's priority to background, and raises it again when focus
leaves the form, including for a render that's already running.

{% exampleDiff "prioritising-main-thread-work-with-the-scheduler-api/01-yielding-to-the-browser.js", "prioritising-main-thread-work-with-the-scheduler-api/03-changing-priority.js", "report" %}

The signal fires a `prioritychange` event whenever its priority changes. The
report listens for it to show that it's still loading while its render waits in
the background, and stops listening once it has rendered.

{% exampleDiff "prioritising-main-thread-work-with-the-scheduler-api/03-changing-priority.js", "prioritising-main-thread-work-with-the-scheduler-api/04-showing-priority-changes.js", "report" %}

## Cancelling out-of-date work

A report like this can end up rendering work nobody needs. Someone might change
the grouping, or the currency, before the report for their previous change has
rendered. By then that report is out of date, and rendering it only delays the
one they want.

The same controller can abort its tasks. Aborting the out-of-date render stops
it at its next yield, and if the worker's data for the earlier options arrives
later, its render never starts.

{% exampleDiff "prioritising-main-thread-work-with-the-scheduler-api/04-showing-priority-changes.js", "prioritising-main-thread-work-with-the-scheduler-api/05-cancelling-out-of-date-work.js", "report" %}

## Browser support

Chrome, Edge and Firefox support the Scheduler API, but Safari doesn't yet. MDN
has the [details of which versions support what][browser-support].

[scheduling-api]:
  https://developer.mozilla.org/en-US/docs/Web/API/Prioritized_Task_Scheduling_API
[inp]: https://web.dev/articles/inp
[yield]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield
[post-task]: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/postTask
[task-controller]:
  https://developer.mozilla.org/en-US/docs/Web/API/TaskController
[task-signal]: https://developer.mozilla.org/en-US/docs/Web/API/TaskSignal
[browser-support]:
  https://developer.mozilla.org/en-US/docs/Web/API/Prioritized_Task_Scheduling_API#browser_compatibility
