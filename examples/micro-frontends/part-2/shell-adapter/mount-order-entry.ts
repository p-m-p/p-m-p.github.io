// shell-adapter/mount-order-entry.ts
import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { createMicroFrontend } from "../micro-frontend/create";
// Defines order entry's elements
import "../order-entry/elements";
import { orderEntry } from "../order-entry/order-entry";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: {
      orders: {
        submitBid: async (bid) => void (await api.post("/orders/bids", bid)),
      },
      prices: {
        subscribe: (listener) => api.stream("/prices", listener),
      },
    },
    shell: { notifications, messages },
    initialState: { instrumentId },
  });
}
