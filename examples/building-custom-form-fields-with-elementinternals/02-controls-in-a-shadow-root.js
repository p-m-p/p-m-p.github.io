// #region trade-size
const template = document.createElement("template");
template.innerHTML = `
  <select aria-label="Common sizes">
    <option value="">Choose a size</option>
    <option>1m</option>
    <option>5m</option>
    <option>10m</option>
    <option>25m</option>
    <option>Other</option>
  </select>
  <input aria-label="Other size" placeholder="2.5m" hidden />
`;

class TradeSize extends HTMLElement {
  #select;
  #input;

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open", delegatesFocus: true });
    root.append(template.content.cloneNode(true));
    this.#select = root.querySelector("select");
    this.#input = root.querySelector("input");
    root.addEventListener("input", () => this.#update());
  }

  #update() {
    // Sizes that aren't in the list are typed in
    const isOther = this.#select.value === "Other";
    this.#input.hidden = !isOther;
  }
}

customElements.define("trade-size", TradeSize);
// #endregion
