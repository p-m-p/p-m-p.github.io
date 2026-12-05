// e2e/shell-driver.ts
import type { Page } from "@playwright/test";
import type { OrderEntryDriver } from "./port";

// Tier 2: order entry in the deployed shell, against real services
export function shellDriver(page: Page): OrderEntryDriver {
  const selectInstrument = (instrumentId: string) =>
    page
      .getByRole("grid", { name: "Instruments" })
      .getByRole("row", { name: instrumentId })
      .click();

  return {
    async mount(instrumentId) {
      await page.goto("/");
      await page
        .getByRole("button", { name: "Order entry" })
        .dragTo(page.getByRole("region", { name: "Workspace" }));
      await selectInstrument(instrumentId);
    },
    selectInstrument,
    notifications: () => page.getByRole("alert"),
  };
}
