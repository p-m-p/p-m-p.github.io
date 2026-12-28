import { LitElement, css, html } from "lit";
import { body, hostProperties, title } from "./styles/typography.js";

export class Typography extends LitElement {
  static tagName = "ds-typography";

  static properties = {
    variant: { type: String },
  };

  constructor() {
    super();
    /** @type {"title" | "body"} */
    this.variant = "body";
  }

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
