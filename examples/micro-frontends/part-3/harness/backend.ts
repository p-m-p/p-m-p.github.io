// harness/backend.ts
import type { Api } from "@shell/api";
import type { Bid } from "../order-entry/port";
import { mockData } from "./mock-data";

const findInstrument = (instrumentId: string) =>
  mockData.instruments.find(
    (instrument) => instrument.instrumentId === instrumentId,
  );

// A REST client for a mocked backend that answers from the mock data
export const backend: Api = {
  async post(url: string, body: unknown) {
    const { instrumentId, quantity } = body as Bid;
    const instrument = findInstrument(instrumentId);
    if (
      url === "/orders/bids" &&
      (!instrument || quantity > instrument.maxQuantity)
    ) {
      throw new Error("422 Unprocessable Content");
    }
    return {};
  },

  stream<T>(url: string, listener: (data: T) => void) {
    if (url !== "/prices") return () => {};
    // Sends every instrument's price on a steady tick, like a live stream
    const timer = setInterval(() => {
      for (const { instrumentId, price } of mockData.instruments) {
        listener({ instrumentId, price } as T);
      }
    }, 100);
    return () => clearInterval(timer);
  },
};
