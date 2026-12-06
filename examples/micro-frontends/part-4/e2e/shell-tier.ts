// e2e/shell-tier.ts
import type { Page } from "@playwright/test";
import type { Tier } from "./tier";

// Tier 2: the deployed app, with order entry as the shell runs it
export const shellTier = (page: Page): Tier => ({
  async mount() {
    await page.goto("/trading");
  },
  setup: {
    async instrumentSelected() {
      // An instrument every environment has, with its limit from the
      // environment itself
      const instrumentId = "VOD.L";
      const response = await page.request.get(
        `/api/instruments/${instrumentId}`,
      );
      const { maxQuantity } = (await response.json()) as {
        maxQuantity: number;
      };

      // Select it in the instrument list, another micro-frontend
      await page
        .getByRole("grid", { name: "Instruments" })
        .getByRole("row", { name: instrumentId })
        .click();
      return { instrumentId, maxQuantity };
    },
  },
});
