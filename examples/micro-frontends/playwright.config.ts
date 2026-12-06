import { defineConfig } from "@playwright/test";
import type { TierName } from "./part-4/e2e/fixtures";

const shellUrl = process.env.SHELL_URL;

// Each part has its own harness, so its specs run against its own code
const harnesses = [
  { part: "part-3", port: 5174 },
  { part: "part-4", port: 5175 },
];

export default defineConfig<{ tierName: TierName }>({
  testMatch: "**/*.e2e.ts",
  projects: [
    ...harnesses.map(({ part, port }) => ({
      name: `${part} harness`,
      testDir: `${part}/e2e`,
      use: {
        tierName: "harness" as const,
        baseURL: `http://localhost:${port}`,
      },
    })),
    // There's no deployed shell for the examples, so this tier only runs
    // where one is configured. Telemetry is only asserted in the harness.
    ...(shellUrl
      ? [
          {
            name: "shell",
            testDir: "part-4/e2e",
            testIgnore: "**/*.telemetry.e2e.ts",
            use: { tierName: "shell" as const, baseURL: shellUrl },
          },
        ]
      : []),
  ],
  webServer: harnesses.map(({ part, port }) => ({
    command: `vite ${part}/harness --config vitest.config.ts --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  })),
});
