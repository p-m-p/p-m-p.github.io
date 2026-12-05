import { test as base } from "@playwright/test";
import { translate } from "./i18n.js";

export { expect } from "@playwright/test";

// Runs each test in the locale of its project, with `t` to look up labels
export const test = base.extend({
  t: async ({ locale }, use) => {
    await use((key) => translate(locale, key));
  },
});
