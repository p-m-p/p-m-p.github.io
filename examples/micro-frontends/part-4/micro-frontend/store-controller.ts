// micro-frontend/store-controller.ts
import { ContextConsumer, type Context } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { MicroFrontendPort, Span, Telemetry } from "./port";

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
  #render?: Span;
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

  hostConnected() {
    const { store, telemetry } = this.#port.value!;
    this.state = this.select(store.getState());
    this.#unsubscribe = store.subscribe((cause) => {
      const state = this.select(store.getState());
      const keys = Object.keys(state) as (keyof TSlice)[];
      // Only update the element when a property it selected changes
      if (keys.every((key) => Object.is(state[key], this.state[key]))) return;
      this.state = state;
      this.#traceRender(telemetry, cause);
      this.host.requestUpdate();
    });
  }

  // Spans the element's update, linked to every change it renders. Changes
  // that arrive before the update are batched into it, so they join its span.
  #traceRender(telemetry: Telemetry, cause?: Span) {
    if (this.#render) {
      if (cause) this.#render.addLink(cause);
      return;
    }
    const render = telemetry.startSpan(`${this.host.localName}.render`, {
      links: cause ? [cause] : [],
    });
    this.#render = render;
    void this.host.updateComplete.then(() => {
      render.end();
      this.#render = undefined;
    });
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }
}
