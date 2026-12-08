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
  open: Tier["open"];
  setup: Tier["setup"];
  driver: ReturnType<typeof orderEntryDriver>;
}>({
  // Each Playwright project sets the tier its specs run in
  tierName: ["harness", { option: true }],
  open: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page).open);
  },
  setup: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page).setup);
  },
  driver: async ({ page }, use) => {
    await use(orderEntryDriver(page));
  },
});

export { expect } from "@playwright/test";
