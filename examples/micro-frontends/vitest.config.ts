import { playwright } from "@vitest/browser-playwright";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Match the TypeScript decorators the examples are written with
  oxc: { decorator: { legacy: true } },
  resolve: {
    alias: { "@shell": fileURLToPath(new URL("shell", import.meta.url)) },
  },
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
    },
  },
});
