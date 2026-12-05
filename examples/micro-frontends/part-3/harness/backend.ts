// harness/backend.ts
import type { Api } from "@shell/api";
import type { Bid } from "../order-entry/port";
import { testData } from "../test-data";

// A REST client for a mocked backend that answers from the test data
export const backend: Api = {
  async post(url: string, body: unknown) {
    const { quantity } = body as Bid;
    if (url === "/orders/bids" && quantity > testData.limits.maxQuantity) {
      throw new Error("422 Unprocessable Content");
    }
    return {};
  },

  stream<T>(url: string, listener: (data: T) => void) {
    if (url === "/prices") {
      for (const tick of testData.prices) listener(tick as T);
    }
    return () => {};
  },
};
