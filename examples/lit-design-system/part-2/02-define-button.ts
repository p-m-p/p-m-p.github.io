// @ds/core/define/button.ts
import { Button } from "@ds/core/button.js";

if (!customElements.get(Button.tagName)) {
  customElements.define(Button.tagName, Button);
}

declare global {
  interface HTMLElementTagNameMap {
    "ds-button": Button;
  }
}
