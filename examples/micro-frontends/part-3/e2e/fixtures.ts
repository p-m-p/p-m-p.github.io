// e2e/fixtures.ts
import { test as base } from "@playwright/test";
import { harnessTier } from "./harness-tier";
import { orderEntryDriver } from "./order-entry-driver";
import type { Tier } from "./tier";
import { shellTier } from "./shell-tier";

export type TierName = "harness" | "shell";

const tiers = { harness: harnessTier, shell: shellTier };

export const test = base.extend<{
  tierName: TierName;
  tier: Tier;
  orderEntry: ReturnType<typeof orderEntryDriver>;
}>({
  // Each Playwright project sets the tier its specs run in
  tierName: ["harness", { option: true }],
  tier: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page));
  },
  orderEntry: async ({ page }, use) => {
    await use(orderEntryDriver(page));
  },
});

export { expect } from "@playwright/test";
