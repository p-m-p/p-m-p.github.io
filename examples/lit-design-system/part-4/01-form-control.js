// @ds/core/form-control.js
import { LitElement } from "lit";

export class FormControl extends LitElement {
  static formAssociated = true;

  static properties = {
    name: { type: String, reflect: true },
    value: { type: String },
  };

  constructor() {
    super();
    this.value = "";
    this.internals = this.attachInternals();
  }

  willUpdate(changed) {
    if (changed.has("value")) {
      this.internals.setFormValue(this.value);
    }
  }

  handleChange(event) {
    this.value = event.target.value;
    this.dispatchEvent(new Event("change", { bubbles: true }));
  }
}
