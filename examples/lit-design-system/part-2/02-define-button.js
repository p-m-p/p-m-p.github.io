// @ds/core/define/button.js
import { Button } from "@ds/core/button.js";

if (!customElements.get(Button.tagName)) {
  customElements.define(Button.tagName, Button);
}
