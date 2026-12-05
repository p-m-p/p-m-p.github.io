// test-data.ts
import type { PriceTick } from "./order-entry/port";

// The data both tiers are set up from: it seeds the harness's mocked backend
// and the deployed environment
export const testData = {
  prices: [
    { instrumentId: "VOD.L", price: 101 },
    { instrumentId: "BARC.L", price: 55 },
  ] satisfies PriceTick[],
  limits: { maxQuantity: 1000 },
};
