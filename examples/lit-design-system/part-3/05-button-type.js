import { LitElement, css, html } from "lit";
// #region styles
import { hostProperties, radius } from "./styles/button.js";

// #endregion

export const colors = ["primary", "secondary", "positive", "negative"];
export const variants = ["filled", "outlined", "text"];

// #region docs
/**
 * Runs an action when it's pressed.
 *
 * @tagname ds-button
 * @slot - The label
 * @slot icon - An icon to show before the label
 */
// #region styles
export class Button extends LitElement {
  // #endregion
  // #endregion
  static tagName = "ds-button";

  static shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  // #region properties
  static formAssociated = true;

  static properties = {
    color: { type: String },
    variant: { type: String },
    type: { type: String },
    disabled: { type: Boolean, reflect: true },
  };

  constructor() {
    super();
    /** @type {"primary" | "secondary" | "positive" | "negative"} */
    this.color = "primary";
    /** @type {"filled" | "outlined" | "text"} */
    this.variant = "filled";
    /** @type {"button" | "submit" | "reset"} */
    this.type = "button";

    this.internals = this.attachInternals();
    this.addEventListener("click", this.handleClick);
  }

  handleClick() {
    if (this.type === "submit") {
      this.internals.form?.requestSubmit();
    } else if (this.type === "reset") {
      this.internals.form?.reset();
    }
  }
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
}
// #endregion
