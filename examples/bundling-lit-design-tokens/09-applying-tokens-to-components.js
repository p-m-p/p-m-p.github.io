import { css } from "lit";

// --button-primary-background is open for implementation
export const hostProperties = css`
  :host {
    --primary-background: var(
      --button-primary-background,
      var(--theme-color-primary-background)
    );
  }
`;

export const primaryBackground = css`var(--primary-background)`;
