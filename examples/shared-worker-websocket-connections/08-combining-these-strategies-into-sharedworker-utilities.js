import { SharedWorkerClient } from "shared-worker-utils";

const worker = new SharedWorker("./shared-worker.js", { type: "module" });

const client = new SharedWorkerClient(worker, {
  onMessage: (message) => {
    console.log("WebSocket update:", message.data);
  },
});

// Send custom messages to the worker
client.send({ type: "custom-action", data: "some data" });
