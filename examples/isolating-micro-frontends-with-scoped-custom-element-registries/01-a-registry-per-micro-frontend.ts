// Each micro-frontend bundles the design system version in its own
// package.json
import { defineElements } from "@ds/components";

export function mountOrderEntry(container: HTMLElement) {
  const registry = new CustomElementRegistry();
  defineElements(registry);

  const root = container.attachShadow({
    mode: "open",
    customElementRegistry: registry,
  });
  root.innerHTML = `<ds-button variant="primary">Place bid</ds-button>`;
}
