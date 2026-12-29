import { LitElement, css, html, nothing } from "lit";
// #region change
import {
  downIcon,
  downText,
  hostProperties,
  upIcon,
  upText,
} from "./styles/price-tile.js";

export class TradingPriceTile extends LitElement {
  // #endregion
  static tagName = "trading-price-tile";

  static properties = {
    instrument: { type: String },
    mid: { type: Number },
    bid: { type: Number },
    offer: { type: Number },
  };

  // #region change
  static styles = [
    hostProperties,
    // #endregion
    css`
      .prices {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--ds-spacing-small);
      }
    `,
    // #region change
    css`
      .up {
        color: ${upText};
      }

      .up::before {
        content: ${upIcon} / "Up";
      }

      .down {
        color: ${downText};
      }

      .down::before {
        content: ${downIcon} / "Down";
      }
    `,
  ];

  willUpdate(changed) {
    const previousMid = changed.get("mid");

    if (previousMid !== undefined) {
      this.direction = this.mid > previousMid ? "up" : "down";
    }
  }

  renderMid() {
    return html`
      <ds-typography variant="title" class=${this.direction ?? nothing}>
        ${this.mid}
      </ds-typography>
    `;
  }
  // #endregion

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

  render() {
    return html`
      <ds-card>
        <h2 slot="heading">${this.instrument}</h2>
        ${this.renderMid()}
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
  // #region change
}
// #endregion
