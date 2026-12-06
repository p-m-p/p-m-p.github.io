// micro-frontend/create.ts
import { ContextProvider } from "@lit/context";
import { createStore } from "./create-store";
import type {
  ActionRuntime,
  Adapter,
  MicroFrontendDefinition,
  Runtime,
} from "./port";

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
      actions: traceActions(definition, runtime),
      telemetry: shell.telemetry,
    },
  });
  container.append(document.createElement(definition.tagName));

  return () => {
    disconnect?.();
    container.replaceChildren();
  };
}

// #region trace-actions
// micro-frontend/create.ts (continued)

// Wraps every action in a span. Each call gets its own runtime, so the changes
// it makes carry its span, even when calls overlap.
function traceActions<TState extends object, TActions, TServices>(
  definition: MicroFrontendDefinition<TState, TActions, TServices>,
  runtime: Runtime<TState, TServices>,
): TActions {
  const { telemetry } = runtime.shell;
  // Only to read the action names
  const names = Object.keys(
    definition.actions(runtime as ActionRuntime<TState, TServices>) as object,
  );

  const traced = names.map((name) => {
    const action = async (...inputs: unknown[]) => {
      const span = telemetry.startSpan(`${definition.tagName}.${name}`);
      const actions = definition.actions({
        ...runtime,
        span,
        setState: (changes) => runtime.setState(changes, span),
      }) as Record<string, (...inputs: unknown[]) => unknown>;

      try {
        return await span.run(() => actions[name](...inputs));
      } catch (error) {
        span.error("UNKNOWN");
        throw error;
      } finally {
        span.end();
      }
    };
    return [name, action];
  });

  return Object.fromEntries(traced) as TActions;
}
// #endregion
