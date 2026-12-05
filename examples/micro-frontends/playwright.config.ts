import { defineConfig } from "@playwright/test";
import type { Tier } from "./part-3/e2e/fixtures";

const shellUrl = process.env.SHELL_URL;

export default defineConfig<{ tier: Tier }>({
  testMatch: "**/*.e2e.ts",
  projects: [
    {
      name: "harness",
      use: { tier: "harness", baseURL: "http://localhost:5174" },
    },
    // There's no deployed shell for the examples, so this tier only runs
    // where one is configured
    ...(shellUrl
      ? [{ name: "shell", use: { tier: "shell" as const, baseURL: shellUrl } }]
      : []),
  ],
  webServer: {
    command:
      "vite part-3/harness --config vitest.config.ts --port 5174 --strictPort",
    url: "http://localhost:5174/?instrument=VOD.L",
    reuseExistingServer: !process.env.CI,
  },
});
