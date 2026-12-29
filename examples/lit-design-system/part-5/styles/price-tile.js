// styles/price-tile.js
import { css } from "lit";

export const hostProperties = css`
  :host {
    --price-tile-up-text: var(--ds-color-text-positive);
    --price-tile-down-text: var(--ds-color-text-negative);
    --price-tile-up-icon: "▲";
    --price-tile-down-icon: "▼";
  }
`;

export const upText = css`var(--price-tile-up-text)`;
export const downText = css`var(--price-tile-down-text)`;
export const upIcon = css`var(--price-tile-up-icon)`;
export const downIcon = css`var(--price-tile-down-icon)`;
