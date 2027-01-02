import { LitElement, html, nothing } from "lit";
import { property } from "lit/decorators.js";

export interface PriceSelectDetail {
  side: "bid" | "offer";
  price: number;
}

declare global {
  interface HTMLElementEventMap {
    "price-select": CustomEvent<PriceSelectDetail>;
  }
}

export class PriceTile extends LitElement {
  static tagName = "trading-price-tile";

  @property() instrument = "";
  @property({ type: Number }) price!: number;
  @property() direction?: "up" | "down";
  @property({ type: Number }) bid!: number;
  @property({ type: Number }) offer!: number;

  get spread() {
    return (this.offer - this.bid).toFixed(1);
  }

  private selectPrice(side: PriceSelectDetail["side"]) {
    this.dispatchEvent(
      new CustomEvent<PriceSelectDetail>("price-select", {
        bubbles: true,
        detail: { side, price: this[side] },
      }),
    );
  }

  render() {
    return html`
      <ds-card>
        <h2 slot="heading">${this.instrument}</h2>
        <ds-typography variant="title" class=${this.direction ?? nothing}>
          ${this.price}
        </ds-typography>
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
