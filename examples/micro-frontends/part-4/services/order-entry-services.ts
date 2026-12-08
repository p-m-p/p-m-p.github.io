// services/order-entry-services.ts
import { ApiError, api } from "@shell/api";
import { OrderError, type OrderEntryServices } from "../order-entry/port";

// Order entry's services on the shell's REST client, for every host that
// talks to a backend
export const orderEntryServices: OrderEntryServices = {
  orders: {
    async submitBid(bid) {
      try {
        const { orderId } = (await api.post("/orders/bids", bid)) as {
          orderId: string;
        };
        return orderId;
      } catch (error) {
        // Order entry knows the orders service's error codes, not the API's
        if (error instanceof ApiError) {
          throw new OrderError(error.code ?? `HTTP_${error.status}`);
        }
        throw error;
      }
    },
  },
  prices: {
    subscribe: (listener) => api.stream("/prices", listener),
  },
};
