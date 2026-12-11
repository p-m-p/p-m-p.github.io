export class DesignSystemElement extends HTMLElement {
  // The registry the element was defined from, or the global one
  protected registry = this.customElementRegistry ?? customElements;

  constructor() {
    super();
    this.attachShadow({ mode: "open", customElementRegistry: this.registry });
  }
}
