// micro-frontend/store-controller.ts
import { ContextConsumer, type Context } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { MicroFrontendPort } from "./port";

export class StoreController<
  TState,
  TActions,
  TSlice,
> implements ReactiveController {
  value!: TSlice;
  #port: ContextConsumer<
    Context<unknown, MicroFrontendPort<TState, TActions>>,
    ReactiveElement
  >;
  #unsubscribe?: () => void;

  constructor(
    private host: ReactiveElement,
    context: Context<unknown, MicroFrontendPort<TState, TActions>>,
    private select: (state: TState) => TSlice,
  ) {
    this.#port = new ContextConsumer(host, { context });
    host.addController(this);
  }

  get actions() {
    return this.#port.value!.actions;
  }

  hostConnected() {
    const { store } = this.#port.value!;
    this.value = this.select(store.getState());
    this.#unsubscribe = store.subscribe(() => {
      const value = this.select(store.getState());
      // Only update the element when its slice of state changes
      if (Object.is(value, this.value)) return;
      this.value = value;
      this.host.requestUpdate();
    });
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }
}
