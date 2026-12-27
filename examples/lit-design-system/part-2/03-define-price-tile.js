// @ds/trading/define/price-tile.js
import "@ds/core/define/button.js";
import "@ds/core/define/card.js";
import "@ds/core/define/typography.js";
import { TradingPriceTile } from "@ds/trading/price-tile.js";

if (!customElements.get(TradingPriceTile.tagName)) {
  customElements.define(TradingPriceTile.tagName, TradingPriceTile);
}
