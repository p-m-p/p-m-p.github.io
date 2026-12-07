// e2e/fixtures.ts
import { baseTest } from "./base-test";
import { harnessTier } from "./harness-tier";
import { orderEntryDriver } from "./order-entry-driver";
import { shellTier } from "./shell-tier";
import type { Tier } from "./tier";

export type TierName = "harness" | "shell";

const tiers = { harness: harnessTier, shell: shellTier };

// Specs get `mount` and `setup` for whichever tier they run in, so they never
// refer to a tier themselves
export const test = baseTest.extend<{
  tierName: TierName;
  tier: Tier;
  mount: Tier["mount"];
  setup: Tier["setup"];
  driver: ReturnType<typeof orderEntryDriver>;
  verify: void;
}>({
  // Each Playwright project sets the tier its specs run in
  tierName: ["harness", { option: true }],
  tier: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page));
  },
  mount: async ({ tier }, use) => {
    await use(tier.mount);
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
