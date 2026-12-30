import { LitElement, html } from "lit";

// #region class
/**
 * Goes to another page.
 *
 * @tagname ds-link
 * @slot - The label
 * @slot icon - An icon to show before the label
 * @slot start-icon - Deprecated, use `icon` instead
 */
export class Link extends LitElement {
  // #endregion
  static tagName = "ds-link";

  static properties = {
    href: { type: String },
  };

  // #region class
  render() {
    return html`
      <a href=${this.href}>
        <slot name="icon">
          <slot name="start-icon"></slot>
        </slot>
        <slot></slot>
      </a>
    `;
  }
}
// #endregion
