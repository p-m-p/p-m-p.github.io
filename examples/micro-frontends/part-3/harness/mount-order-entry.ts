// harness/mount-order-entry.ts
import { createMicroFrontend } from "../micro-frontend/create";
// Defines order entry's elements
import "../order-entry/elements";
import { orderEntry } from "../order-entry/order-entry";
import { orderEntryServices } from "../services/order-entry-services";
import { shell } from "./shell";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: orderEntryServices,
    shell,
    initialState: { instrumentId },
  });
}
