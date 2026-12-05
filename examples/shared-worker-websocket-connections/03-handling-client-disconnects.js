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
addEventListener("connect", (event) => {
  const port = event.ports[0];
  connections.add(port);

  if (!socket) {
    connectSocket();
  }

  port.addEventListener("message", (message) => {
    if (message.data.type === "disconnect") {
      connections.delete(port);
    }
  });
  port.start();
});
// #endregion
