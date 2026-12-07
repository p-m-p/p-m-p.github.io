// micro-frontend/create.ts
import { ContextProvider } from "@lit/context";
import { createStore } from "./create-store";
import type { Adapter, MicroFrontendDefinition } from "./port";

export function createMicroFrontend<TState extends object, TActions, TServices>(
  definition: MicroFrontendDefinition<TState, TActions, TServices>,
  container: HTMLElement,
  adapter: Adapter<TState, TServices>,
) {
  const { getState, setState, subscribe } = createStore<TState>({
    ...definition.initialState,
    ...adapter.initialState,
  });
  const { services, shell } = adapter;
  const runtime = { getState, setState, services, shell };
  const disconnect = definition.connect?.(runtime);

  new ContextProvider(container, {
    context: definition.context,
    initialValue: {
      // Elements can read the store but not write to it
      store: { getState, subscribe },
      actions: definition.actions(runtime),
      telemetry: shell.telemetry,
    },
  });
  container.append(document.createElement(definition.tagName));

  return () => {
    disconnect?.();
    container.replaceChildren();
  };
}
