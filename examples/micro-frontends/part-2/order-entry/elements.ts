// order-entry/elements.ts
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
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
    `;
  }
}
