// e2e/tier.ts
// How the specs reach order entry in a tier
export interface Tier {
  // Gets order entry on screen: rendering it in the harness, or navigating to
  // it in the deployed app
  mount: () => Promise<void>;
  // Prepares the tier for a spec and returns what the spec needs to know, so
  // each tier can use its own data
  setup: {
    instrumentSelected: () => Promise<{
      instrumentId: string;
      maxQuantity: number;
    }>;
  };
  // #region verify
  // Checks what the tier collected while a spec ran, after the spec passes
  verify?: () => Promise<void>;
  // #endregion
}
