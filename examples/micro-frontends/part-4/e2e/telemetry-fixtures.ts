// e2e/telemetry-fixtures.ts
import { harnessTier } from "./harness-tier";
import { test as tierTest } from "./fixtures";

// Telemetry specs run in the harness only, where order entry's telemetry stays
// in the page for them to read
export const test = tierTest.extend<{
  setup: ReturnType<typeof harnessTier>["setup"];
  telemetry: {
    spans: () => ReturnType<Window["harness"]["spans"]>;
    counts: () => ReturnType<Window["harness"]["counts"]>;
  };
}>({
  setup: async ({ page }, use) => {
    await use(harnessTier(page).setup);
  },
  telemetry: async ({ page }, use) => {
    await use({
      // eslint-disable-next-line unicorn/prefer-global-this
      spans: () => page.evaluate(() => window.harness.spans()),
      // eslint-disable-next-line unicorn/prefer-global-this
      counts: () => page.evaluate(() => window.harness.counts()),
    });
  },
});

export { expect } from "@playwright/test";
