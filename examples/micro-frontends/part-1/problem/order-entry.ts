import { LitElement, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";

// Shared first-party singleton: the shell configures the endpoint and auth
import { api } from "@shell/api";

// Shared first-party singleton: only works when the shell has loaded it and
// rendered its notification UI
import { notifications } from "@shell/notifications";

type Bid = { instrumentId: string; price: number; quantity: number };

@customElement("order-entry")
export class OrderEntry extends LitElement {
  @property() instrumentId = "";
  @state() isSubmitting = false;

  async #onSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement);
    const bid: Bid = {
      instrumentId: this.instrumentId,
      price: Number(form.get("price")),
      quantity: Number(form.get("quantity")),
    };

    this.isSubmitting = true;
    try {
      // The micro-frontend knows the app's API route and payload
      await api.post("/orders/bids", bid);
      notifications.success(`Bid submitted at ${bid.price}`);
    } catch {
      notifications.error("Bid could not be submitted");
    } finally {
      this.isSubmitting = false;
    }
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
        <button ?disabled=${this.isSubmitting}>Submit bid</button>
      </form>
    `;
  }
}
