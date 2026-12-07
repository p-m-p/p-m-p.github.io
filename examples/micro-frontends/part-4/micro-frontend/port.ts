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
  telemetry: Telemetry;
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
  telemetry: Telemetry;
}

// What an adapter supplies to create a micro-frontend
export interface Adapter<TState, TServices> {
  services: TServices;
  shell: ShellServices;
  initialState?: Partial<TState>;
}
// #endregion

// #region telemetry
// micro-frontend/port.ts (continued)

// What a micro-frontend reports, whatever the host does with it
export type Attributes = Record<string, string | number>;

export interface Span {
  setAttribute: (key: string, value: string | number) => void;
  error: (code: string) => void;
  end: () => void;
  // Runs the callback with this span active, so requests carry its trace
  // context
  run: <T>(callback: () => T) => T;
}

export interface Telemetry {
  startSpan: (
    name: string,
    options?: { attributes?: Attributes; links?: Span[] },
  ) => Span;
  count: (name: string, attributes?: Attributes) => void;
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
