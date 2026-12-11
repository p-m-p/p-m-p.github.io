import { defineElements } from "@ds/components";

export function hydrateOrderEntry(container: HTMLElement) {
  const registry = new CustomElementRegistry();
  defineElements(registry);
  registry.initialize(container.shadowRoot!);
}
