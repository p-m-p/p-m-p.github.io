import {
  test,
  type PlaywrightTestArgs,
  type PlaywrightTestOptions,
  type PlaywrightWorkerArgs,
  type PlaywrightWorkerOptions,
  type TestType,
} from "@playwright/test";

// Playwright's test without its own `mount`, which renders stories, so the
// tiers can supply theirs
export const baseTest = test as TestType<
  Omit<PlaywrightTestArgs, "mount"> & PlaywrightTestOptions,
  PlaywrightWorkerArgs & PlaywrightWorkerOptions
>;
