import { LitElement, html } from "lit";

export class Select extends LitElement {
  static tagName = "ds-select";

  static properties = {
    label: { type: String },
    options: { type: Array },
    value: { type: String },
  };

  constructor() {
    super();
    this.options = [];
  }

  // #region event
  handleChange(event) {
    this.value = event.target.value;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
  // #endregion

  render() {
    return html`
      <label>
        ${this.label}
        <select @change=${this.handleChange}>
          ${this.options.map(
            (option) => html`
              <option .selected=${option === this.value}>${option}</option>
            `,
          )}
        </select>
      </label>
    `;
  }
}
