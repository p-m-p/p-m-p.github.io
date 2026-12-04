// order-entry/controller.ts
import { ContextConsumer, createContext } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { Bid, OrderEntryPort, OrderEntryState } from "./port";

// Each host provides its adapter's port under this context
export const orderEntryPortContext = createContext<OrderEntryPort>(
  Symbol("order-entry-port"),
);

export class OrderEntryController implements ReactiveController {
  state!: OrderEntryState;
  #port: ContextConsumer<typeof orderEntryPortContext, ReactiveElement>;
  #unsubscribe?: () => void;

  constructor(private host: ReactiveElement) {
    this.#port = new ContextConsumer(host, { context: orderEntryPortContext });
    host.addController(this);
  }

  // State in: the element updates whenever the store changes
  hostConnected() {
    const { store } = this.#port.value!;
    this.state = store.getState();
    this.#unsubscribe = store.subscribe(() => {
      this.state = store.getState();
      this.host.requestUpdate();
    });
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }

  // Action out
  submitBid(bid: Bid) {
    this.#port.value!.actions.submitBid(bid);
  }
}
