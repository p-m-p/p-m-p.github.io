// #region markup
const template = document.createElement("template");
template.innerHTML = `
  <select>
    <button><selectedcontent></selectedcontent></button>
    <option value="" hidden>Choose a size</option>
    <option value="1000000">1m</option>
    <option value="2000000">2m</option>
    <option value="5000000">5m</option>
    <option value="10000000">10m</option>
    <option value="25000000">25m</option>
    <option value="50000000">50m</option>
  </select>
`;
// #endregion

// #region styles
const styles = new CSSStyleSheet();
styles.replaceSync(`
  :host {
    display: inline-block;
  }

  select,
  ::picker(select) {
    appearance: base-select;
  }

  select {
    min-width: 10rem;
    padding: 0.5rem 0.75rem;
    border: 1px solid;
    border-radius: 0.25rem;
  }

  select:open::picker(select) {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
    padding: 0.5rem;
  }

  option {
    justify-content: center;
    border: 1px solid;
    border-radius: 0.25rem;
  }

  option:checked {
    background: royalblue;
    color: white;
  }

  option::checkmark {
    display: none;
  }
`);
// #endregion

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
