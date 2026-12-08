// shell-adapter/mount-order-entry.ts
import { ContextProvider } from "@lit/context";
import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { orderEntryPortContext } from "../order-entry/controller";
// Defines the <order-entry> element
import "../order-entry/order-entry";
import type { Bid, OrderEntryPort, OrderEntryState } from "../order-entry/port";
import { createStore } from "./create-store";

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  // The external store, created once for each mounted micro-frontend
  const store = createStore<OrderEntryState>({
    instrumentId,
    isSubmitting: false,
  });

  // State in: messages from other micro-frontends update the store
  const unsubscribe = messages.subscribe("instrument-selected", (message) =>
    store.setState({ instrumentId: message.instrumentId }),
  );

  // Actions out: submitting a bid calls the API and notifies the user
  async function submitBid(bid: Bid) {
    store.setState({ isSubmitting: true });
    try {
      await api.post("/orders/bids", bid);
      notifications.success(`Bid submitted at ${bid.price}`);
    } catch {
      notifications.error("Bid could not be submitted");
    } finally {
      store.setState({ isSubmitting: false });
    }
  }

  const port: OrderEntryPort = { store, actions: { submitBid } };
  new ContextProvider(container, {
    context: orderEntryPortContext,
    initialValue: port,
  });
  container.append(document.createElement("order-entry"));

  return () => {
    unsubscribe();
    container.replaceChildren();
  };
}
