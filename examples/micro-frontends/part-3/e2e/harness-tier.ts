// e2e/harness-tier.ts
import type { Page } from "@playwright/test";
import { mockData } from "../harness/mock-data";
import type { Tier } from "./tier";

// Tier 1: order entry in the test harness, with the harness adapter and a
// mocked backend
export const harnessTier = (page: Page): Tier => ({
  async mount() {
    await page.goto("/");
    await page.evaluate(() => globalThis.harness.mount());
  },
  setup: {
    async instrumentSelected() {
      const [{ instrumentId, maxQuantity }] = mockData.instruments;
      // Select the instrument as another micro-frontend would
      await page.evaluate(
        (instrumentId) =>
          globalThis.harness.publish("instrument-selected", { instrumentId }),
        instrumentId,
      );
      return { instrumentId, maxQuantity };
    },
  },
});
