// shell-adapter/mount-order-entry.ts
import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { createMicroFrontend } from "../micro-frontend/create";
import { orderEntry } from "../order-entry/order-entry";
import { createOrderEntryServices } from "../services/order-entry-services";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: createOrderEntryServices(api),
    shell: { notifications, messages },
    initialState: { instrumentId },
  });
}
