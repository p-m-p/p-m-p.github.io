// order-entry/order-entry.ts
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { OrderEntryController } from "./controller";

@customElement("order-entry")
export class OrderEntry extends LitElement {
  #orderEntry = new OrderEntryController(this);

  #onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    this.#orderEntry.submitBid({
      instrumentId: this.#orderEntry.state.instrumentId,
      price: Number(form.get("price")),
      quantity: Number(form.get("quantity")),
    });
  }

  render() {
    return html`
      <form @submit=${this.#onSubmit}>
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
