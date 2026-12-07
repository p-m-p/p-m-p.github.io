// e2e/harness-tier.ts
import { expect, type Page } from "@playwright/test";
import { budgets } from "./budgets";
import { mockBackend } from "./mock-backend";
import { mockData } from "./mock-data";
import type { Tier } from "./tier";

// Tier 1: order entry in the test harness, with the harness adapter and a
// mocked backend
export const harnessTier = (page: Page): Tier => ({
  async mount() {
    await mockBackend(page);
    await page.goto("/");
    // eslint-disable-next-line unicorn/prefer-global-this
    await page.evaluate(() => window.harness.mount());
  },
  setup: {
    async instrumentSelected() {
      const [{ instrumentId, maxQuantity }] = mockData.instruments;
      // Select the instrument as another micro-frontend would
      await page.evaluate(
        (instrumentId) =>
          // eslint-disable-next-line unicorn/prefer-global-this
          window.harness.publish("instrument-selected", { instrumentId }),
        instrumentId,
      );
      return { instrumentId, maxQuantity };
    },
  },
  // #region verify
  // Checks every span the spec caused that has a budget
  async verify() {
    // eslint-disable-next-line unicorn/prefer-global-this
    const spans = await page.evaluate(() => window.harness.spans());
    for (const { name, durationMs } of spans) {
      const budget = budgets[name];
      if (budget !== undefined) {
        expect.soft(durationMs, name).toBeLessThan(budget);
      }
    }
  },
  // #endregion
});
