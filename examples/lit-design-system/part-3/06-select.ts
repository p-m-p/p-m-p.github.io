import { LitElement, html } from "lit";
import { property } from "lit/decorators.js";

export class Select extends LitElement {
  static tagName = "ds-select";

  @property() label = "";
  @property({ type: Array }) options: string[] = [];
  @property() value = "";

  // #region event
  private handleChange(event: Event) {
    this.value = (event.target as HTMLSelectElement).value;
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
