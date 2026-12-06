// e2e/mock-data.ts
// What the mocked backend answers with. Only tier 1 uses it, so it can change
// without touching the deployed environment.
export const mockData = {
  instruments: [
    { instrumentId: "VOD.L", price: 101, maxQuantity: 1000 },
    { instrumentId: "BARC.L", price: 55, maxQuantity: 500 },
    // The orders service is unavailable for this one
    { instrumentId: "GLEN.L", price: 420, maxQuantity: 800, unavailable: true },
  ],
};
