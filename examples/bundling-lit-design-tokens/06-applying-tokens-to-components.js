import { css } from "lit";

// The props export contains the host selector with all of the component properties
export const props = css`
  :host {
    --button-primary-background: var(--theme-color-primary-background);
  }
`;

// Individual token exports
export const primaryBackground = css`var(--button-primary-background)`;
