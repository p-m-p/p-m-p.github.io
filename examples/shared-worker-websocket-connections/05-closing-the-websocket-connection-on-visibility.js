const connections = new Set();
let socket;

function connectSocket() {
  socket = new WebSocket("wss://example.com/socket");

  socket.addEventListener("message", (event) => {
    broadcast(JSON.parse(event.data));
  });
}

function broadcast(message) {
  for (const port of connections) port.postMessage(message);
}

// #region connect
// Keep track of hidden connections
let hiddenCount = 0;

addEventListener("connect", (event) => {
  const port = event.ports[0];
  connections.add(port);

  if (!socket) {
    connectSocket();
  }

  port.addEventListener("message", (message) => {
    if (message.data.type === "disconnect") {
      connections.delete(port);
    } else if (message.data.type === "visibilitychange") {
      if (message.data.hidden) {
        hiddenCount++;
      } else {
        hiddenCount--;
      }

      if (hiddenCount === connections.size) {
        socket.close();
      } else if (!socket || socket.readyState === WebSocket.CLOSED) {
        connectSocket();
      }
    }
  });
  port.start();
});
// #endregion
