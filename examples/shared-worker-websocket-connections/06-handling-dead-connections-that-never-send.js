const connections = new Set();

// #region heartbeat
const lastPongs = new Map();
const HEARTBEAT_INTERVAL = 30_000; // 30 seconds

function removePort(port) {
  connections.delete(port);
  lastPongs.delete(port);
  port.removeEventListener("message", handleMessage);
}

function handleMessage(event) {
  const port = event.target;

  if (event.data.type === "pong") {
    lastPongs.set(port, Date.now());
  } else if (event.data.type === "disconnect") {
    removePort(port);
  }
}

setInterval(() => {
  for (const port of connections) {
    const now = Date.now();
    const lastPong = lastPongs.get(port);

    // If no pong received then consider the port disconnected
    // Skip newly connected ports that haven't received a ping yet
    if (lastPong && now - lastPong > HEARTBEAT_INTERVAL) {
      removePort(port);
    } else {
      port.postMessage({ type: "ping" });
      // Set initial timestamp for new connections
      if (!lastPong) {
        lastPongs.set(port, now);
      }
    }
  }
}, HEARTBEAT_INTERVAL);

addEventListener("connect", (event) => {
  const port = event.ports[0];
  connections.add(port);
  port.addEventListener("message", handleMessage);
  port.start();
});
// #endregion
