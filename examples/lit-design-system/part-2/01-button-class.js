// @ds/core/button.js
import { LitElement, html } from "lit";

export class Button extends LitElement {
  static tagName = "ds-button";

  static properties = {
    color: { reflect: true },
    variant: { reflect: true },
  };

  render() {
    return html`<button><slot></slot></button>`;
  }
}
