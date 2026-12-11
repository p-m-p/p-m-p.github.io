import { DesignSystemElement } from "./design-system-element.js";

const template = document.createElement("template");
template.innerHTML = `
  <button part="trigger">
    <slot name="value"></slot>
    <ds-icon name="chevron-down"></ds-icon>
  </button>
  <div popover><slot></slot></div>
`;

export class Select extends DesignSystemElement {
  connectedCallback() {
    const content = document.importNode(template.content, {
      customElementRegistry: this.registry,
    });
    this.shadowRoot!.replaceChildren(content);
  }
}
