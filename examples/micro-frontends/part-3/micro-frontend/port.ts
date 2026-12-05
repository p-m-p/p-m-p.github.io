// #region port
// micro-frontend/port.ts
import type { Context } from "@lit/context";

export interface Store<TState> {
  getState: () => TState;
  subscribe: (listener: () => void) => () => void;
}

// Driving side: what the micro-frontend's elements use
export interface MicroFrontendPort<TState, TActions> {
  store: Store<TState>;
  actions: TActions;
}

// Driven side: services every host provides, whatever the micro-frontend
export interface ShellServices {
  notifications: {
    success: (message: string) => void;
    error: (message: string) => void;
  };
  messages: {
    subscribe: <T>(topic: string, listener: (message: T) => void) => () => void;
  };
}

// What an adapter supplies to create a micro-frontend
export interface Adapter<TState, TServices> {
  services: TServices;
  shell: ShellServices;
  initialState?: Partial<TState>;
}
// #endregion

// #region definition
// micro-frontend/port.ts (continued)

// What a micro-frontend's behaviour works with in any host
export type Runtime<TState, TServices> = {
  getState: () => TState;
  setState: (changes: Partial<TState>) => void;
  services: TServices;
  shell: ShellServices;
};

export type MicroFrontendDefinition<TState, TActions, TServices> = {
  tagName: string;
  context: Context<unknown, MicroFrontendPort<TState, TActions>>;
  initialState: TState;
  actions: (runtime: Runtime<TState, TServices>) => TActions;
  // Subscribes to sources outside the micro-frontend and returns a cleanup
  connect?: (runtime: Runtime<TState, TServices>) => () => void;
};
// #endregion
