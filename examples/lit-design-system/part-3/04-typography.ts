import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
import { body, hostProperties, title } from "./styles/typography.js";

export class Typography extends LitElement {
  static tagName = "ds-typography";

  @property() variant: "title" | "body" = "body";

  // #region styles
  static styles = [
    hostProperties,
    css`
      .title {
        font: ${title};
      }

      .body {
        font: ${body};
      }

      ::slotted(*) {
        font: inherit;
      }
    `,
  ];

  render() {
    return html`<slot class=${this.variant}></slot>`;
  }
  // #endregion
}
