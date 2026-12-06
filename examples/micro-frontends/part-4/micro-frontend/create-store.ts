// micro-frontend/create-store.ts
import type { Span } from "./port";

export function createStore<T extends object>(initialState: T) {
  let state = initialState;
  const listeners = new Set<(cause?: Span) => void>();

  return {
    getState: () => state,
    subscribe: (listener: (cause?: Span) => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    // The cause is the span behind the change, if there is one
    setState: (changes: Partial<T>, cause?: Span) => {
      state = { ...state, ...changes };
      for (const listener of listeners) listener(cause);
    },
  };
}
