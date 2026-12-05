const connections = new Set();
let socket;

// Establish the WebSocket connection
function connectSocket() {
  socket = new WebSocket("wss://example.com/socket");

  socket.addEventListener("message", (event) => {
    broadcast(JSON.parse(event.data));
  });
}

// Broadcast a message to all connected ports
function broadcast(message) {
  connections.forEach((port) => port.postMessage(message));
}

// Handle new connections from clients
onconnect = (ev) => {
  const port = ev.ports[0];
  connections.add(port);

  // Establish the WebSocket connection if not already connected
  if (!socket) {
    connectSocket();
  }
};
