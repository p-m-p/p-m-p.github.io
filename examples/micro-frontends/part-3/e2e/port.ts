// e2e/port.ts
import type { Locator } from "@playwright/test";

// What a spec needs from order entry, whichever tier it runs in
export interface OrderEntryDriver {
  mount: (instrumentId: string) => Promise<void>;
  // Setup: select an instrument the way another micro-frontend would
  selectInstrument: (instrumentId: string) => Promise<void>;
  notifications: () => Locator;
}
