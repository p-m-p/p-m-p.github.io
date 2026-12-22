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

const multipliers = { k: 1_000, m: 1_000_000 };

// Reads 2.5m as 2500000, and anything that isn't a size as NaN
function parseSize(text) {
  const match = /^([\d.]+)([km]?)$/i.exec(text.trim());
  if (!match) return NaN;
  const [, amount, unit] = match;
  return Math.round(amount * (multipliers[unit.toLowerCase()] ?? 1));
}

class TradeSize extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ["required"];

  #internals = this.attachInternals();
  #select;
  #input;

  constructor() {
    super();
    // The form's label names the group
    this.#internals.role = "group";
    const root = this.attachShadow({ mode: "open", delegatesFocus: true });
    root.append(template.content.cloneNode(true));
    this.#select = root.querySelector("select");
    this.#input = root.querySelector("input");
    root.addEventListener("input", () => this.#update());
  }

  attributeChangedCallback() {
    this.#update();
  }

  formResetCallback() {
    this.#select.value = "";
    this.#input.value = "";
    this.#update();
  }

  formDisabledCallback(disabled) {
    this.#select.disabled = disabled;
    this.#input.disabled = disabled;
  }

  #update() {
    // Sizes that aren't in the list are typed in
    const isOther = this.#select.value === "Other";
    this.#input.hidden = !isOther;
    if (isOther) {
      this.#internals.states.add("custom");
    } else {
      this.#internals.states.delete("custom");
    }

    const control = isOther ? this.#input : this.#select;
    const size = parseSize(control.value);
    // Without a size, the form submits nothing for the element
    this.#internals.setFormValue(size || null);
    this.#validate(control, size);
  }

  #validate(control, size) {
    if (control.value && !size) {
      this.#internals.setValidity(
        { badInput: true },
        "Enter a size, such as 2.5m or 750k",
        control,
      );
    } else if (this.hasAttribute("required") && !size) {
      this.#internals.setValidity(
        { valueMissing: true },
        "Choose or enter a size",
        control,
      );
    } else {
      // Without any problems, the element is valid
      this.#internals.setValidity({});
    }
  }
}

customElements.define("trade-size", TradeSize);
// #endregion
