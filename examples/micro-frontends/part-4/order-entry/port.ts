// order-entry/port.ts
export type Bid = { instrumentId: string; price: number; quantity: number };

export type PriceTick = { instrumentId: string; price: number };

export type OrderEntryState = {
  instrumentId: string;
  price?: number;
  isSubmitting: boolean;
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
