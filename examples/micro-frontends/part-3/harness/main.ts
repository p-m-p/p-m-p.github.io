// harness/main.ts
import "../order-entry/elements";
import { mountOrderEntry } from "./mount-order-entry";
import { publish } from "./shell";

const harness = {
  // Renders order entry without an instrument, for setup to select one
  mount() {
    mountOrderEntry(document.querySelector("main")!, "");
  },
  publish,
};

// Lets tests render order entry and drive the fake shell services
// eslint-disable-next-line unicorn/no-global-object-property-assignment
globalThis.harness = harness;

declare global {
  var harness: {
    mount: () => void;
    publish: typeof publish;
  };
}
