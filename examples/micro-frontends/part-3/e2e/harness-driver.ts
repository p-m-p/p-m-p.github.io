// e2e/harness-driver.ts
import type { Page } from "@playwright/test";
import type { OrderEntryDriver } from "./port";

// Tier 1: order entry alone in the test harness, with a mocked backend
export function harnessDriver(page: Page): OrderEntryDriver {
  return {
    async mount(instrumentId) {
      await page.goto(`/?instrument=${instrumentId}`);
    },
    async selectInstrument(instrumentId) {
      await page.evaluate(
        (instrumentId) =>
          globalThis.harness.publish("instrument-selected", { instrumentId }),
        instrumentId,
      );
    },
    notifications: () =>
      page.getByRole("list", { name: "Notifications" }).getByRole("listitem"),
  };
}
