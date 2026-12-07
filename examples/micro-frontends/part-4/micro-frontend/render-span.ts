// micro-frontend/render-span.ts
import { ContextConsumer, type Context } from "@lit/context";
import type { ReactiveController, ReactiveElement } from "lit";
import type { Span, Telemetry } from "./port";

// Traces an element's update: started before the update, the span ends once
// the element has rendered
export class RenderSpan implements ReactiveController {
  #port: ContextConsumer<
    Context<unknown, { telemetry: Telemetry }>,
    ReactiveElement
  >;
  #span?: Span;

  constructor(
    host: ReactiveElement,
    context: Context<unknown, { telemetry: Telemetry }>,
    private name: string,
  ) {
    this.#port = new ContextConsumer(host, { context });
    host.addController(this);
  }

  start(options?: { links?: Span[] }) {
    this.#span = this.#port.value!.telemetry.startSpan(this.name, options);
  }

  hostUpdated() {
    this.#span?.end();
    this.#span = undefined;
  }
}
