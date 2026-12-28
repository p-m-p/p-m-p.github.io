// @ds/core/button.js
import { LitElement, html } from "lit";

export class Button extends LitElement {
  static tagName = "ds-button";

  static properties = {
    color: { type: String },
    variant: { type: String },
  };

  constructor() {
    super();
    this.color = "primary";
    this.variant = "filled";
  }

  render() {
    return html`
      <button class="${this.color} ${this.variant}">
        <slot></slot>
      </button>
    `;
  }
}
