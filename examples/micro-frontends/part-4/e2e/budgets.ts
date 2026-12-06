// e2e/budgets.ts
// Generous limits in milliseconds, to catch major regressions rather than
// small changes
export const budgets: Record<string, number> = {
  "order-entry.submitBid": 500,
  "order-entry.render": 50,
  "order-entry-price.render": 50,
};
