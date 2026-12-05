// harness/main.ts
import "../order-entry/elements";
import { mountOrderEntry } from "./mount-order-entry";
import { publish } from "./shell";

const query = new URLSearchParams(location.search);
mountOrderEntry(document.querySelector("main")!, query.get("instrument")!);

// Lets tests drive the fake shell services
// eslint-disable-next-line unicorn/no-global-object-property-assignment
globalThis.harness = { publish };

declare global {
  var harness: { publish: typeof publish };
}
