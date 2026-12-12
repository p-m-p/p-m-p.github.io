// Each micro-frontend depends on the design system version in its own
// package.json, and imports only the elements it renders
import { Button } from "@ds/components/button";
import { defineElements } from "@ds/components/define";

export function mountOrderEntry(container: HTMLElement) {
  const registry = new CustomElementRegistry();
  defineElements(registry, [Button]);

  const root = container.attachShadow({
    mode: "open",
    customElementRegistry: registry,
  });
  root.innerHTML = `<ds-button variant="primary">Place bid</ds-button>`;
}
