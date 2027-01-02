import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

// #region event
export interface PriceSelectDetail {
  side: "bid" | "offer";
  price: number;
}

declare global {
  interface HTMLElementEventMap {
    "price-select": CustomEvent<PriceSelectDetail>;
  }
}

// #region layout
export class TradingPriceTile extends LitElement {
  // #endregion
  // #endregion
  static tagName = "trading-price-tile";

  @property() instrument = "";
  @property({ type: Number }) mid!: number;
  @property({ type: Number }) bid!: number;
  @property({ type: Number }) offer!: number;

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
  private selectPrice(side: PriceSelectDetail["side"]) {
    this.dispatchEvent(
      new CustomEvent<PriceSelectDetail>("price-select", {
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
  // #region event
}
// #endregion
// #endregion
