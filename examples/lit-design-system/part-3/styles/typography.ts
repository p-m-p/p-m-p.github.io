// @ds/core/styles/typography.ts
import { css } from "lit";

export const hostProperties = css`
  :host {
    --typography-title: var(--ds-typography-title);
    --typography-body: var(--ds-typography-body);
  }
`;

export const title = css`var(--typography-title)`;
export const body = css`var(--typography-body)`;
