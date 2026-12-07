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
  #orderEntry = new StoreController(this, orderEntryContext, ({ bids }) => ({
    bids,
  }));
  #shown = 0;
  #render?: Span;

  // Traces the update that shows a new bid, linked to the span that submitted
  // it, so the bid's trace leads to the time it took to show
  willUpdate() {
    const { bids } = this.#orderEntry.state;
    if (bids.length > this.#shown) {
      this.#render = this.#orderEntry.telemetry.startSpan(
        "order-entry-bids.render",
        { links: [bids.at(-1)!.span] },
      );
    }
    this.#shown = bids.length;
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
