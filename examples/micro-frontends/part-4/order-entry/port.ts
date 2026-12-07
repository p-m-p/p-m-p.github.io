// order-entry/port.ts
import type { Span } from "../micro-frontend/port";

export type Bid = { instrumentId: string; price: number; quantity: number };

// A bid the orders service accepted, with the span that submitted it, so the
// update that shows it can link to it
export type SubmittedBid = Bid & { span: Span };

export type PriceTick = { instrumentId: string; price: number };

export type OrderEntryState = {
  instrumentId: string;
  price?: number;
  isSubmitting: boolean;
  bids: SubmittedBid[];
};

export type OrderEntryActions = {
  submitBid: (price: number, quantity: number) => void;
};

// What order entry needs from every host
export type OrderEntryServices = {
  orders: { submitBid: (bid: Bid) => Promise<void> };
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
