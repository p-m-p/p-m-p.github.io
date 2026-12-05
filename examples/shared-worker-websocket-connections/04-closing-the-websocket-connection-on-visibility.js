const worker = new SharedWorker("shared-worker.js");
const port = worker.port;

port.start();

// #region visibility
document.addEventListener("visibilitychange", () => {
  port.postMessage({
    type: "visibilitychange",
    hidden: document.hidden,
  });
});
// #endregion
