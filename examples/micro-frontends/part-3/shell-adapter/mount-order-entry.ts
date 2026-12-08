// shell-adapter/mount-order-entry.ts
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { createMicroFrontend } from "../micro-frontend/create";
// Defines order entry's elements
import "../order-entry/elements";
import { orderEntry } from "../order-entry/order-entry";
import { orderEntryServices } from "../services/order-entry-services";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: orderEntryServices,
    shell: { notifications, messages },
    initialState: { instrumentId },
  });
}
