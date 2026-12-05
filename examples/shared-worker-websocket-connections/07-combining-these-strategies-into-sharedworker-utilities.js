import { PortManager } from "shared-worker-utils";

let socket;

const portManager = new PortManager({
  onActiveCountChange: (activeCount, totalCount) => {
    // Close socket when no active clients, open when clients become active
    if (activeCount === 0 && socket) {
      socket.close();
      socket = null;
    } else if (activeCount > 0 && !socket) {
      connectSocket();
    }
  },
  onMessage: (port, message) => {
    // Handle custom messages from clients
    console.log("Custom action received:", message.data);

    // Respond to the client that sent the message
    port.postMessage({
      type: "custom-action-response",
      data: `Received your data: ${message.data}`,
    });
  },
});

function connectSocket() {
  socket = new WebSocket("wss://example.com/socket");

  socket.addEventListener("message", (event) => {
    // Broadcast to all connected clients
    portManager.broadcast(JSON.parse(event.data));
  });
}

self.onconnect = (event) => {
  portManager.handleConnect(event.ports[0]);
};
