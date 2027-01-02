import "@ds/trading/define/price-tile.js";
import { openOrderEntry } from "./order-entry.js";
import { subscribe } from "./prices.js";

const tile = document.querySelector("trading-price-tile")!;

subscribe(tile.instrument, ({ price, bid, offer }) => {
  Object.assign(tile, { price, bid, offer });
});

tile.addEventListener("price-select", ({ detail }) => {
  openOrderEntry(tile.instrument, detail.side, detail.price);
});
