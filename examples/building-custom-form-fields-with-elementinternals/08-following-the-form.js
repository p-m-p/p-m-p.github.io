import styles from "./trade-size.css" with { type: "css" };

const template = document.querySelector("#trade-size-template");

// #region trade-size
class TradeSize extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ["required"];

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

  attributeChangedCallback() {
    this.#select.required = this.hasAttribute("required");
    this.#update();
  }

  formResetCallback() {
    this.#select.value = "";
    this.#update();
  }

  formDisabledCallback(disabled) {
    this.#select.disabled = disabled;
  }

  #update() {
    this.#internals.setFormValue(this.#select.value);
    // The select already knows whether it's valid
    this.#internals.setValidity(
      this.#select.validity,
      this.#select.validationMessage,
      this.#select,
    );

    if (Number(this.#select.value) >= 25_000_000) {
      this.#internals.states.add("large");
    } else {
      this.#internals.states.delete("large");
    }
  }
}

customElements.define("trade-size", TradeSize);
// #endregion
