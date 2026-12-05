// class is exported from @ds/card/Card the
// defined element from named export @ds/card
export class Card extends HTMLElement {
  static register(tagName = "my-card") {
    customElements.define(tagName, this);
  }
}
