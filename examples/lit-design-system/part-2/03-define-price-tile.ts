// @ds/trading/define/price-tile.ts
import "@ds/core/define/button.js";
import "@ds/core/define/card.js";
import "@ds/core/define/typography.js";
import { TradingPriceTile } from "@ds/trading/price-tile.js";

if (!customElements.get(TradingPriceTile.tagName)) {
  customElements.define(TradingPriceTile.tagName, TradingPriceTile);
}

declare global {
  interface HTMLElementTagNameMap {
    "trading-price-tile": TradingPriceTile;
  }
}
