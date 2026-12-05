import { css } from "lit";

// The hostProperties export contains the host selector with all of the component properties
export const hostProperties = css`
  :host {
    --button-primary-background: var(--theme-color-primary-background);
  }
`;

// Individual token exports
export const primaryBackground = css`var(--button-primary-background)`;
