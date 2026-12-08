// e2e/fixtures.ts
import { test as base } from "@playwright/test";
import { harnessTier } from "./harness-tier";
import { orderEntryDriver } from "./order-entry-driver";
import { shellTier } from "./shell-tier";
import type { Tier } from "./tier";

export type TierName = "harness" | "shell";

const tiers = { harness: harnessTier, shell: shellTier };

// Specs get `open` and `setup` for whichever tier they run in, so they never
// refer to a tier themselves
export const test = base.extend<{
  tierName: TierName;
  tier: Tier;
  open: Tier["open"];
  setup: Tier["setup"];
  driver: ReturnType<typeof orderEntryDriver>;
  verify: void;
}>({
  // Each Playwright project sets the tier its specs run in
  tierName: ["harness", { option: true }],
  tier: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page));
  },
  open: async ({ tier }, use) => {
    await use(tier.open);
  },
  setup: async ({ tier }, use) => {
    await use(tier.setup);
  },
  driver: async ({ page }, use) => {
    await use(orderEntryDriver(page));
  },
  // #region verify
  // Runs for every spec, and once a spec passes, lets the tier check what it
  // collected while the spec ran
  verify: [
    async ({ tier }, use, testInfo) => {
      await use();
      if (testInfo.status === "passed") await tier.verify?.();
    },
    { auto: true },
  ],
  // #endregion
});

export { expect } from "@playwright/test";
