import { Button } from "./button.js";
import { Icon } from "./icon.js";
import { Select } from "./select.js";

export function defineElements(
  registry: CustomElementRegistry = customElements,
) {
  registry.define("ds-button", Button);
  registry.define("ds-icon", Icon);
  registry.define("ds-select", Select);
}
