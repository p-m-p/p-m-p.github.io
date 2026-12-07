// harness/main.ts
import "../order-entry/elements";
import { mountOrderEntry } from "./mount-order-entry";
import { publish, spanExporter, telemetry } from "./shell";

const harness = {
  // Renders order entry without an instrument, for setup to select one
  mount() {
    mountOrderEntry(document.querySelector("main")!, "");
  },
  publish,
  // The spans order entry has reported, with their durations
  async spans() {
    await telemetry.flush();
    return spanExporter.getFinishedSpans().map(({ name, duration }) => ({
      name,
      durationMs: duration[0] * 1000 + duration[1] / 1e6,
    }));
  },
};

// Lets tests render order entry, drive the fake shell services and read its
// spans
// eslint-disable-next-line unicorn/prefer-global-this, unicorn/no-global-object-property-assignment
window.harness = harness;

declare global {
  interface Window {
    harness: typeof harness;
  }
}
