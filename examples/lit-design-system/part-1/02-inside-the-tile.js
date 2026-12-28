import { LitElement, html } from "lit";

export class TradingPriceTile extends LitElement {
  static tagName = "trading-price-tile";

  static properties = {
    instrument: { type: String },
    mid: { type: Number },
    bid: { type: Number },
    offer: { type: Number },
  };

  get spread() {
    return (this.offer - this.bid).toFixed(1);
  }

  selectPrice(side) {
    this.dispatchEvent(
      new CustomEvent("price-select", {
        bubbles: true,
        detail: { side, price: this[side] },
      }),
    );
  }

  // #region template
  render() {
    return html`
      <ds-card>
        <h2 slot="heading">${this.instrument}</h2>
        <ds-typography>${this.mid}</ds-typography>
        <ds-button color="negative" @click=${() => this.selectPrice("bid")}>
          Bid ${this.bid}
        </ds-button>
        <ds-button color="positive" @click=${() => this.selectPrice("offer")}>
          Offer ${this.offer}
        </ds-button>
        <ds-typography>Spread ${this.spread}</ds-typography>
      </ds-card>
    `;
  }
  // #endregion
}
