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

  // Spans the element's update when something with a span changed the state,
  // such as an action, linked to every change batched into the update. A
  // change with no span, like a price tick, isn't traced, as rendering every
  // tick would record far more spans than it's worth.
  #traceRender(telemetry: Telemetry, cause?: Span) {
    if (!cause) return;
    if (this.#render) {
      this.#render.addLink(cause);
      return;
    }
    this.#render = telemetry.startSpan(`${this.host.localName}.render`, {
      links: [cause],
    });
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

  // Ends the span once the element has rendered
  hostUpdated() {
    this.#render?.end();
    this.#render = undefined;
  }

  hostDisconnected() {
    this.#unsubscribe?.();
  }
}
