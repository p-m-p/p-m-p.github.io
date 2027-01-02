// styles/price-tile.ts
import { css } from "lit";

export const hostProperties = css`
  :host {
    --price-tile-gap: var(--ds-spacing-small);
    --price-tile-up-color: var(--ds-color-text-positive);
    --price-tile-down-color: var(--ds-color-text-negative);
    --price-tile-up-icon: "▲";
    --price-tile-down-icon: "▼";
  }
`;

export const gap = css`var(--price-tile-gap)`;
export const upColor = css`var(--price-tile-up-color)`;
export const downColor = css`var(--price-tile-down-color)`;
export const upIcon = css`var(--price-tile-up-icon)`;
export const downIcon = css`var(--price-tile-down-icon)`;
