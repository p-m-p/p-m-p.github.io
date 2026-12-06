// storybook/render.ts
import { action } from "storybook/actions";
import { createMicroFrontend } from "../micro-frontend/create";
import type {
  Adapter,
  MicroFrontendDefinition,
  ShellServices,
} from "../micro-frontend/port";

// Shell services that log to the actions panel instead of a shell
export const shell: ShellServices = {
  notifications: {
    success: action("notifications.success"),
    error: action("notifications.error"),
  },
  messages: { subscribe: () => () => {} },
  telemetry: {
    startSpan(name) {
      action("telemetry.span")(name);
      return {
        setAttribute: () => {},
        addLink: () => {},
        error: action(`telemetry.span ${name} error`),
        end: () => {},
        run: (callback) => callback(),
      };
    },
    count: action("telemetry.count"),
  },
};

let unmount: (() => void) | undefined;

// Renders a micro-frontend with the services a story supplies
export function renderMicroFrontend<TState extends object, TActions, TServices>(
  definition: MicroFrontendDefinition<TState, TActions, TServices>,
  { services, initialState }: Omit<Adapter<TState, TServices>, "shell">,
) {
  // Clean up the previous story's subscriptions
  unmount?.();
  const container = document.createElement("div");
  unmount = createMicroFrontend(definition, container, {
    services,
    shell,
    initialState,
  });
  return container;
}
