// @ds/core/button.ts
import { LitElement, html } from "lit";
import { property } from "lit/decorators.js";

export const colors = ["primary", "secondary", "positive", "negative"] as const;
export const variants = ["filled", "outlined", "text"] as const;

export type ButtonColor = (typeof colors)[number];
export type ButtonVariant = (typeof variants)[number];

export class Button extends LitElement {
  static tagName = "ds-button";

  @property() color: ButtonColor = "primary";
  @property() variant: ButtonVariant = "filled";

  render() {
    return html`
      <button class="${this.color} ${this.variant}">
        <slot></slot>
      </button>
    `;
  }
}
