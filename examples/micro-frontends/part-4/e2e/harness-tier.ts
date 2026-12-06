// e2e/harness-tier.ts
import type { Page } from "@playwright/test";
import { mockBackend } from "./mock-backend";
import { mockData } from "./mock-data";
import type { Tier } from "./tier";

// Tier 1: order entry in the test harness, with the harness adapter and a
// mocked backend
export const harnessTier = (page: Page) => {
  // Selects an instrument as another micro-frontend would
  async function select({
    instrumentId,
    maxQuantity,
  }: {
    instrumentId: string;
    maxQuantity: number;
  }) {
    await page.evaluate(
      (instrumentId) =>
        // eslint-disable-next-line unicorn/prefer-global-this
        window.harness.publish("instrument-selected", { instrumentId }),
      instrumentId,
    );
    return { instrumentId, maxQuantity };
  }

  const tier = {
    async mount() {
      await mockBackend(page);
      await page.goto("/");
      // eslint-disable-next-line unicorn/prefer-global-this
      await page.evaluate(() => window.harness.mount());
    },
    setup: {
      instrumentSelected: () => select(mockData.instruments[0]),
      // Only the mocked backend can make the orders service unavailable
      unavailableInstrumentSelected: () =>
        select(mockData.instruments.find(({ unavailable }) => unavailable)!),
    },
  };
  return tier satisfies Tier;
};
