// @ds/core/form-control.ts
import { LitElement, type PropertyValues } from "lit";
import { property } from "lit/decorators.js";

export class FormControl extends LitElement {
  static formAssociated = true;

  @property({ reflect: true }) name?: string;
  @property() value = "";

  protected internals = this.attachInternals();

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("value")) {
      this.internals.setFormValue(this.value);
    }
  }

  protected handleChange(event: Event) {
    this.value = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
}
