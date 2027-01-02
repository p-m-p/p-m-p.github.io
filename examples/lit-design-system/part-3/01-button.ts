import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
// #region styles
import { hostProperties, radius } from "./styles/button.js";

// #endregion

// #region options
export const colors = ["primary", "secondary", "positive", "negative"] as const;
export const variants = ["filled", "outlined", "text"] as const;

export type ButtonColor = (typeof colors)[number];
export type ButtonVariant = (typeof variants)[number];

// #endregion

// #region docs
/**
 * Runs an action when it's pressed.
 *
 * @tagname ds-button
 * @slot - The label
 * @slot icon - An icon to show before the label
 */
// #region styles
// #region options
export class Button extends LitElement {
  // #endregion
  // #endregion
  // #endregion
  static tagName = "ds-button";

  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  // #region options
  // #region properties
  @property() color: ButtonColor = "primary";
  @property() variant: ButtonVariant = "filled";
  @property({ type: Boolean, reflect: true }) disabled = false;
  // #endregion
  // #endregion

  // #region styles
  static styles = [
    hostProperties,
    css`
      button {
        border-radius: ${radius};
      }
    `,
  ];
  // #endregion

  // #region template
  render() {
    return html`
      <button
        type="button"
        class="${this.color} ${this.variant}"
        ?disabled=${this.disabled}>
        <slot name="icon"></slot>
        <slot></slot>
      </button>
    `;
  }
  // #endregion
  // #region styles
  // #region options
}
// #endregion
// #endregion
