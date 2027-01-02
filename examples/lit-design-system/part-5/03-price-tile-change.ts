// #region change
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
// #endregion
import { property } from "lit/decorators.js";
import type { PriceSelectDetail } from "./01-price-tile.js";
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

  @property() instrument = "";
  @property({ type: Number }) mid!: number;
  @property({ type: Number }) bid!: number;
  @property({ type: Number }) offer!: number;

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

  private direction?: "up" | "down";

  protected willUpdate(changed: PropertyValues<this>) {
    const previousMid = changed.get("mid");

    if (previousMid !== undefined) {
      this.direction = this.mid > previousMid ? "up" : "down";
    }
  }

  private renderMid() {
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
