// e2e/fixtures.ts
import { test as base } from "@playwright/test";
import { harnessDriver } from "./harness-driver";
import type { OrderEntryDriver } from "./port";
import { shellDriver } from "./shell-driver";

export type Tier = "harness" | "shell";

const drivers = { harness: harnessDriver, shell: shellDriver };

export const test = base.extend<{ tier: Tier; orderEntry: OrderEntryDriver }>({
  // Each Playwright project sets the tier its specs run in
  tier: ["harness", { option: true }],
  orderEntry: async ({ page, tier }, use) => {
    await use(drivers[tier](page));
  },
});

export { expect } from "@playwright/test";
