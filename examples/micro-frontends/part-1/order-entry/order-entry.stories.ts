// #region story
// order-entry/order-entry.stories.ts
import type { OrderEntryPort } from "./port";

const submittingPort: OrderEntryPort = {
  store: {
    getState: () => ({ instrumentId: "VOD.L", isSubmitting: true }),
    subscribe: () => () => {},
  },
  actions: { submitBid: () => {} },
};
// #endregion

export { submittingPort };
