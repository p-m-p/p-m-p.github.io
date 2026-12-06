// e2e/fixtures.ts
import {
  test as playwrightTest,
  type PlaywrightTestArgs,
  type PlaywrightTestOptions,
  type PlaywrightWorkerArgs,
  type PlaywrightWorkerOptions,
  type TestType,
} from "@playwright/test";
import { harnessTier } from "./harness-tier";
import { orderEntryDriver } from "./order-entry-driver";
import { shellTier } from "./shell-tier";
import type { Tier } from "./tier";

export type TierName = "harness" | "shell";

const tiers = { harness: harnessTier, shell: shellTier };

// Playwright's own `mount` renders stories, and the tiers replace it
const base = playwrightTest as TestType<
  Omit<PlaywrightTestArgs, "mount"> & PlaywrightTestOptions,
  PlaywrightWorkerArgs & PlaywrightWorkerOptions
>;

// Specs get `mount` and `setup` for whichever tier they run in, so they never
// refer to a tier themselves
export const test = base.extend<{
  tierName: TierName;
  mount: Tier["mount"];
  setup: Tier["setup"];
  driver: ReturnType<typeof orderEntryDriver>;
}>({
  // Each Playwright project sets the tier its specs run in
  tierName: ["harness", { option: true }],
  mount: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page).mount);
  },
  setup: async ({ page, tierName }, use) => {
    await use(tiers[tierName](page).setup);
  },
  driver: async ({ page }, use) => {
    await use(orderEntryDriver(page));
  },
});

export { expect } from "@playwright/test";
