import { LitElement, css, html } from "lit";

// #region layout
export class TradingPriceTile extends LitElement {
  // #endregion
  static tagName = "trading-price-tile";

  static properties = {
    instrument: { type: String },
    mid: { type: Number },
    bid: { type: Number },
    offer: { type: Number },
  };

  // #region layout
  static styles = css`
    .prices {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--ds-spacing-small);
    }
  `;

  // #endregion
  get spread() {
    return (this.offer - this.bid).toFixed(1);
  }

  // #region event
  selectPrice(side) {
    this.dispatchEvent(
      new CustomEvent("price-select", {
        bubbles: true,
        detail: { side, price: this[side] },
      }),
    );
  }
  // #endregion

  // #region layout
  render() {
    return html`
      <ds-card>
        <h2 slot="heading">${this.instrument}</h2>
        <ds-typography variant="title">${this.mid}</ds-typography>
        <div class="prices">
          <ds-button color="negative" @click=${() => this.selectPrice("bid")}>
            Bid ${this.bid}
          </ds-button>
          <ds-button color="positive" @click=${() => this.selectPrice("offer")}>
            Offer ${this.offer}
          </ds-button>
        </div>
        <ds-typography>Spread ${this.spread}</ds-typography>
      </ds-card>
    `;
  }
}
// #endregion
