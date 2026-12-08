// order-entry/port.ts
import type { Span } from "../micro-frontend/port";

export type Bid = { instrumentId: string; price: number; quantity: number };

export type PriceTick = { instrumentId: string; price: number };

export type OrderEntryState = {
  instrumentId: string;
  price?: number;
  isSubmitting: boolean;
  bids: Bid[];
  // The span that submitted the last accepted bid, so the update that shows it
  // can link to it
  lastBidSpan?: Span;
};

export type OrderEntryActions = {
  submitBid: (price: number, quantity: number) => void;
};

// What order entry needs from every host
export type OrderEntryServices = {
  // Resolves with the ID the orders service gave the order
  orders: { submitBid: (bid: Bid) => Promise<string> };
  prices: {
    subscribe: (listener: (tick: PriceTick) => void) => () => void;
  };
};

// A bid the orders service rejected, with its error code
export class OrderError extends Error {
  constructor(readonly code: string) {
    super(`Order rejected with ${code}`);
  }
}
