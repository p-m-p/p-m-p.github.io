// services/order-entry-services.ts
import { api } from "@shell/api";
import type { OrderEntryServices } from "../order-entry/port";

// Order entry's services on the shell's REST client, for every host that
// talks to a backend
export const orderEntryServices: OrderEntryServices = {
  orders: {
    submitBid: async (bid) => void (await api.post("/orders/bids", bid)),
  },
  prices: {
    subscribe: (listener) => api.stream("/prices", listener),
  },
};
