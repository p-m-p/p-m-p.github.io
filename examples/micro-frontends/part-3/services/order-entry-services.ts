// services/order-entry-services.ts
import type { Api } from "@shell/api";
import type { OrderEntryServices } from "../order-entry/port";

// Order entry's services on top of a REST client, whichever backend it calls
export function createOrderEntryServices(api: Api): OrderEntryServices {
  return {
    orders: {
      submitBid: async (bid) => void (await api.post("/orders/bids", bid)),
    },
    prices: {
      subscribe: (listener) => api.stream("/prices", listener),
    },
  };
}
