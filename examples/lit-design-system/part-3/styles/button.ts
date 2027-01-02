// @ds/core/styles/button.ts
import { css } from "lit";

export const hostProperties = css`
  :host {
    --button-radius: var(--ds-radius-medium);
  }
`;

export const radius = css`var(--button-radius)`;
