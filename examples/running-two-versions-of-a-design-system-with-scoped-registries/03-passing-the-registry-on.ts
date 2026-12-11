import { LitElement } from "lit";

export class DesignSystemElement extends LitElement {
  protected override createRenderRoot() {
    const customElementRegistry = this.customElementRegistry ?? customElements;
    const { shadowRootOptions } = this.constructor as typeof LitElement;

    this.attachShadow({ ...shadowRootOptions, customElementRegistry });
    this.renderOptions.creationScope = {
      importNode: (node, deep) =>
        document.importNode(node, { selfOnly: !deep, customElementRegistry }),
    };

    return super.createRenderRoot();
  }
}
