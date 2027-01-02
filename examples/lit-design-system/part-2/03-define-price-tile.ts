// @ds/trading/define/price-tile.ts
import "@ds/core/define/button.js";
import "@ds/core/define/card.js";
import "@ds/core/define/typography.js";
import { PriceTile } from "@ds/trading/price-tile.js";

if (!customElements.get(PriceTile.tagName)) {
  customElements.define(PriceTile.tagName, PriceTile);
}

declare global {
  interface HTMLElementTagNameMap {
    "trading-price-tile": PriceTile;
  }
}
