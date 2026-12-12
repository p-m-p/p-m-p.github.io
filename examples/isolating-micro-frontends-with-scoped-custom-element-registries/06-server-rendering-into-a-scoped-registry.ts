import { Button } from "@ds/components/button";
import { defineElements } from "@ds/components/define";

export function hydrateOrderEntry(container: HTMLElement) {
  const registry = new CustomElementRegistry();
  defineElements(registry, [Button]);
  registry.initialize(container.shadowRoot!);
}
