// #region class
// @ds/core/select.js
import { html } from "lit";
import { FormControl } from "@ds/core/form-control.js";

export class Select extends FormControl {
  static tagName = "ds-select";

  static properties = {
    options: { type: Array },
  };

  constructor() {
    super();
    this.options = [];
  }

  // #endregion
  handleChange(event) {
    this.value = event.target.value;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // #region class
  render() {
    return html`
      <select @change=${this.handleChange}>
        ${this.options.map(
          (option) => html`
            <option .selected=${option === this.value}>${option}</option>
          `,
        )}
      </select>
    `;
  }
}
// #endregion
