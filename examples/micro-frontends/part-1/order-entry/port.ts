// order-entry/port.ts
export type Bid = { instrumentId: string; price: number; quantity: number };

export type OrderEntryState = {
  // Changes when the user selects an instrument in another micro-frontend
  instrumentId: string;
  isSubmitting: boolean;
};

export type OrderEntryActions = {
  submitBid: (bid: Bid) => void;
};

export interface OrderEntryPort {
  // The micro-frontend can read the store but not write to it
  store: {
    getState: () => OrderEntryState;
    subscribe: (listener: () => void) => () => void;
  };
  actions: OrderEntryActions;
}
