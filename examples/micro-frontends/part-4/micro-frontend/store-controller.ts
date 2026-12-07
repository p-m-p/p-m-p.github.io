// micro-frontend/store-controller.ts
import { ContextConsumer, type Context } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { MicroFrontendPort } from "./port";

export class StoreController<
  TState,
  TActions,
  TSlice extends object,
> implements ReactiveController {
  #port: ContextConsumer<
    Context<unknown, MicroFrontendPort<TState, TActions>>,
    ReactiveElement
  >;
  #unsubscribe?: () => void;
  state!: TSlice;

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

  get telemetry() {
    return this.#port.value!.telemetry;
  }

  hostConnected() {
    const { store } = this.#port.value!;
    this.state = this.select(store.getState());
    this.#unsubscribe = store.subscribe(() => {
      const state = this.select(store.getState());
      const keys = Object.keys(state) as (keyof TSlice)[];
      // Only update the element when a property it selected changes
      if (keys.every((key) => Object.is(state[key], this.state[key]))) return;
      this.state = state;
      this.host.requestUpdate();
    });
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }
}
