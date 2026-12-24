import styles from "./trade-size.css" with { type: "css" };

const template = document.querySelector("#trade-size-template");

// #region trade-size
class TradeSize extends HTMLElement {
  static formAssociated = true;

  #internals = this.attachInternals();
  #select;

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open", delegatesFocus: true });
    root.adoptedStyleSheets = [styles];
    root.append(template.content.cloneNode(true));
    this.#select = root.querySelector("select");
    this.#select.addEventListener("input", () => this.#update());
  }

  connectedCallback() {
    this.#select.ariaLabelledByElements = [...this.#internals.labels];
  }

  #update() {
    this.#internals.setFormValue(this.#select.value);
  }
}

customElements.define("trade-size", TradeSize);
// #endregion
