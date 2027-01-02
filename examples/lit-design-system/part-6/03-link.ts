import { LitElement, html } from "lit";
import { property } from "lit/decorators.js";

// #region class
/**
 * Goes to another page.
 *
 * @tagname ds-link
 * @slot - The label
 * @slot start-icon - An icon to show before the label
 */
export class Link extends LitElement {
  // #endregion
  static tagName = "ds-link";

  @property() href = "";

  // #region class
  render() {
    return html`
      <a href=${this.href}>
        <slot name="start-icon"></slot>
        <slot></slot>
      </a>
    `;
  }
}
// #endregion
