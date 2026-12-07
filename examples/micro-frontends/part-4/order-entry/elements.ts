// order-entry/elements.ts
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import type { Span } from "../micro-frontend/port";
import { StoreController } from "../micro-frontend/store-controller";
import { orderEntryContext } from "./order-entry";

@customElement("order-entry-price")
export class OrderEntryPrice extends LitElement {
  #orderEntry = new StoreController(this, orderEntryContext, ({ price }) => ({
    price,
  }));

  render() {
    return html`<output>${this.#orderEntry.state.price ?? "–"}</output>`;
  }
}

// #region bids
@customElement("order-entry-bids")
export class OrderEntryBids extends LitElement {
  #orderEntry = new StoreController(
    this,
    orderEntryContext,
    ({ bids, lastBidSpan }) => ({ bids, lastBidSpan }),
  );
  #render?: Span;

  // The element only updates when a bid is accepted, so traces the update that
  // shows it, linked to the span that submitted it
  willUpdate() {
    const { lastBidSpan } = this.#orderEntry.state;
    if (!lastBidSpan) return;
    this.#render = this.#orderEntry.telemetry.startSpan(
      "order-entry-bids.render",
      { links: [lastBidSpan] },
    );
  }

  updated() {
    this.#render?.end();
    this.#render = undefined;
  }

  render() {
    return html`
      <table>
        <tr>
          <th>Instrument</th>
          <th>Price</th>
          <th>Quantity</th>
        </tr>
        ${this.#orderEntry.state.bids.map(
          ({ instrumentId, price, quantity }) => html`
            <tr>
              <td>${instrumentId}</td>
              <td>${price}</td>
              <td>${quantity}</td>
            </tr>
          `,
        )}
      </table>
    `;
  }
}
// #endregion

@customElement("order-entry")
export class OrderEntry extends LitElement {
  #orderEntry = new StoreController(
    this,
    orderEntryContext,
    ({ isSubmitting }) => ({ isSubmitting }),
  );

  #onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    this.#orderEntry.actions.submitBid(
      Number(form.get("price")),
      Number(form.get("quantity")),
    );
  }

  render() {
    return html`
      <form @submit=${this.#onSubmit}>
        <order-entry-price></order-entry-price>
        <label>
          Bid price
          <input name="price" type="number" min="0" step="any" required />
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min="1" required />
        </label>
        <button ?disabled=${this.#orderEntry.state.isSubmitting}>
          Submit bid
        </button>
      </form>
      <order-entry-bids></order-entry-bids>
    `;
  }
}
