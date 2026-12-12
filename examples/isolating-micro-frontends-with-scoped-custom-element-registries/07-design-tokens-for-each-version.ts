// Each micro-frontend depends on the design system version in its own
// package.json, and imports only the elements it renders
import { Button } from "@ds/components/button";
import { defineElements } from "@ds/components/define";
// A constructed stylesheet that sets this version's tokens on :host
import { tokens } from "@ds/tokens";

export function mountOrderEntry(container: HTMLElement) {
  const registry = new CustomElementRegistry();
  defineElements(registry, [Button]);

  const root = container.attachShadow({
    mode: "open",
    customElementRegistry: registry,
  });
  root.adoptedStyleSheets = [tokens];
  root.innerHTML = `<ds-button variant="primary">Place bid</ds-button>`;
}
