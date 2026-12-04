// micro-frontend/create-store.ts
export function createStore<T extends object>(initialState: T) {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setState: (changes: Partial<T>) => {
      state = { ...state, ...changes };
      for (const listener of listeners) listener();
    },
  };
}
