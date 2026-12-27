import { LitElement, html } from "lit";

export class TradingPriceTile extends LitElement {
  static tagName = "trading-price-tile";

  static properties = {
    instrument: {},
    mid: { type: Number },
    bid: { type: Number },
    offer: { type: Number },
  };

  get spread() {
    return (this.offer - this.bid).toFixed(1);
  }

  // #region template
  render() {
    return html`
      <ds-card>
        <h2 slot="heading">${this.instrument}</h2>
        <ds-typography>${this.mid}</ds-typography>
        <ds-button color="negative" variant="filled">
          Bid ${this.bid}
        </ds-button>
        <ds-button color="positive" variant="filled">
          Offer ${this.offer}
        </ds-button>
        <ds-typography>Spread ${this.spread}</ds-typography>
      </ds-card>
    `;
  }
  // #endregion
}
