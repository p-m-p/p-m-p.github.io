---
title: Optimising WebSocket connections with a SharedWorker
description:
  With a SharedWorker we can share a WebSocket connection across browser tabs.
  Effectively managing connections to the SharedWorker can be tricky but these
  simple strategies ensure stable and efficient connection handling.
tags:
  - posts
  - web workers
  - websockets
  - javascript
  - performance
date: 2025-11-14
social_card: shared-worker-websocket-connections.jpg
---

## Using a SharedWorker to share a WebSocket connection

Consider an online shopping site that uses a WebSocket connection to notify
users of events such as order updates, the number of people viewing the same
item or the status of promotional deals. Users may typically open a few browser
tabs to the same site with different products they want to buy. Without a
SharedWorker each browser tab creates a WebSocket connection to the server and
as the number of visitors to the site increases, so does the number of open
connections and the load on the server.

Moving the WebSocket connection management to a [SharedWorker][shared-worker]
creates a single connection shared across the user's browser tabs. Each tab
connects to the SharedWorker using a [MessagePort][message-port] and receives
messages from the worker when events occur.

{% example "shared-worker-websocket-connections/01-using-a-sharedworker-to-share-a.js" %}

## Handling client disconnects

The MessagePort API doesn't provide an event for a disconnect. This means that
if a user closes a tab, removing the associated MessagePort from the set of
`connections` becomes problematic.

The client side of the SharedWorker connection needs to notify the worker when
the tab closes. Listening for the `beforeunload` event and sending a specific
message to the worker to signal that the tab closed.

{% example "shared-worker-websocket-connections/02-handling-client-disconnects.js" %}

The SharedWorker needs to listen for the message and remove the corresponding
MessagePort from the connections set.

{% example "shared-worker-websocket-connections/03-handling-client-disconnects.js", "connect" %}

This works in most cases but is not totally reliable. More on how to deal with
that later.

## Closing the WebSocket connection on visibility change

When the tab becomes invisible, such as when the user switches to another
website tab or minimises the browser, the WebSocket connection might become
unnecessary. To optimise resource usage further, the client can notify the
SharedWorker of visibility changes using the [Page Visibility
API][page-visibility]. Listening for the `visibilitychange` event and sending a
message to the worker indicating whether the document hides or shows.

{% example "shared-worker-websocket-connections/04-closing-the-websocket-connection-on-visibility.js", "visibility" %}

The SharedWorker can handle these visibility change messages to close the
connection when no tab is visible and reopen it when at least one tab becomes
visible.

{% exampleDiff "shared-worker-websocket-connections/03-handling-client-disconnects.js", "shared-worker-websocket-connections/05-closing-the-websocket-connection-on-visibility.js", "connect" %}

## Handling dead connections that never send a disconnect

The `beforeunload` event is not a totally reliable way to detect and close the
port connection. To ensure the cleanup of closed ports from the connections set,
a heartbeat mechanism becomes necessary. The heartbeat periodically sends a
"ping" message to each connected port. If a port doesn't respond with a "pong"
message before the next ping, remove it.

{% example "shared-worker-websocket-connections/06-handling-dead-connections-that-never-send.js", "heartbeat" %}

## Combining these strategies into SharedWorker utilities

The [shared-worker-utils][shared-worker-utils] package implements these
strategies in small helper classes. In a SharedWorker the PortManager handles
connection management and tracks client state, tab visibility.

{% example "shared-worker-websocket-connections/07-combining-these-strategies-into-sharedworker-utilities.js" %}

On the client side the SharedWorkerClient receives messages from the worker and
sends messages internally when the tab visibility changes.

{% example "shared-worker-websocket-connections/08-combining-these-strategies-into-sharedworker-utilities.js" %}

Check the complete example of using the library to manage a WebSocket connection
in the [GitHub repository][github-repo-example].

[github-repo-example]:
  https://github.com/p-m-p/shared-worker-utils/tree/main/packages/example
[message-port]: https://developer.mozilla.org/en-US/docs/Web/API/MessagePort
[page-visibility]:
  https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API
[shared-worker]: https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker
[shared-worker-utils]: https://github.com/p-m-p/shared-worker-utils
[websocket]: https://developer.mozilla.org/en-US/docs/Web/API/WebSocket
