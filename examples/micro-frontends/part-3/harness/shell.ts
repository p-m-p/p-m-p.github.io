// harness/shell.ts
import type { ShellServices } from "../micro-frontend/port";

const topics = new Map<string, Set<(message: unknown) => void>>();

// Shows notifications in the page, where tests can find them
function notify(message: string) {
  const item = document.createElement("li");
  item.textContent = message;
  document.querySelector("#notifications")!.append(item);
}

// Fake shell services that tests drive and inspect through the page
export const shell: ShellServices = {
  notifications: { success: notify, error: notify },
  messages: {
    subscribe<T>(topic: string, listener: (message: T) => void) {
      const listeners = topics.get(topic) ?? new Set();
      listeners.add(listener as (message: unknown) => void);
      topics.set(topic, listeners);
      return () => listeners.delete(listener as (message: unknown) => void);
    },
  },
};

// Publishes a message as another micro-frontend would
export function publish(topic: string, message: unknown) {
  const listeners = topics.get(topic) ?? [];
  for (const listener of listeners) listener(message);
}
