import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";
// #region styles
import { hostProperties, radius } from "./styles/button.js";

// #endregion

export const colors = ["primary", "secondary", "positive", "negative"] as const;
export const variants = ["filled", "outlined", "text"] as const;

export type ButtonColor = (typeof colors)[number];
export type ButtonVariant = (typeof variants)[number];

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

  @property() color: ButtonColor = "primary";
  @property() variant: ButtonVariant = "filled";
  @property() type: "button" | "submit" | "reset" = "button";
  @property({ type: Boolean, reflect: true }) disabled = false;

  private internals = this.attachInternals();

  constructor() {
    super();
    this.addEventListener("click", this.handleClick);
  }

  private handleClick() {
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
