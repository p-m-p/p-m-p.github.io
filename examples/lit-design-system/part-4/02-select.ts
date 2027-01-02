// #region class
// @ds/core/select.ts
import { html } from "lit";
import { property } from "lit/decorators.js";
import { FormControl } from "@ds/core/form-control.js";

export class Select extends FormControl {
  static tagName = "ds-select";

  @property({ type: Array }) options: string[] = [];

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
