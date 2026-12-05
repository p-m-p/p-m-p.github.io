onconnect = (ev) => {
  const port = ev.ports[0];
  connections.add(port);

  if (!socket) {
    connectSocket();
  }

  port.addEventListener("message", (event) => {
    if (event.data.type === "disconnect") {
      connections.delete(port);
    }
  });
};
