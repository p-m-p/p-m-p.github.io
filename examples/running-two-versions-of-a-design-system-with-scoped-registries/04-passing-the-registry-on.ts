import { html } from "lit";
import { DesignSystemElement } from "./design-system-element.js";

export class Select extends DesignSystemElement {
  render() {
    return html`
      <button part="trigger">
        <slot name="value"></slot>
        <ds-icon name="chevron-down"></ds-icon>
      </button>
      <div popover><slot></slot></div>
    `;
  }
}
