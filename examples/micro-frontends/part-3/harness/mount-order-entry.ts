// harness/mount-order-entry.ts
import { createMicroFrontend } from "../micro-frontend/create";
import { orderEntry } from "../order-entry/order-entry";
import { createOrderEntryServices } from "../services/order-entry-services";
import { backend } from "./backend";
import { shell } from "./shell";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: createOrderEntryServices(backend),
    shell,
    initialState: { instrumentId },
  });
}
