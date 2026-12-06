import { defineConfig } from "@playwright/test";
import type { TierName } from "./part-3/e2e/fixtures";

const shellUrl = process.env.SHELL_URL;

export default defineConfig<{ tierName: TierName }>({
  testMatch: "**/*.e2e.ts",
  projects: [
    {
      name: "harness",
      use: { tierName: "harness", baseURL: "http://localhost:5174" },
    },
    // There's no deployed shell for the examples, so this tier only runs
    // where one is configured
    ...(shellUrl
      ? [
          {
            name: "shell",
            use: { tierName: "shell" as const, baseURL: shellUrl },
          },
        ]
      : []),
  ],
  webServer: {
    command:
      "vite part-3/harness --config vitest.config.ts --port 5174 --strictPort",
    url: "http://localhost:5174",
    reuseExistingServer: !process.env.CI,
  },
});
