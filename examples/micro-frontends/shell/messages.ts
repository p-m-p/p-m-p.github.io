// A fake of the shell's message bus between micro-frontends
type InstrumentSelected = { instrumentId: string };

const topics = new Map<string, Set<(message: unknown) => void>>();

function subscribe(
  topic: "instrument-selected",
  listener: (message: InstrumentSelected) => void,
): () => void;
function subscribe<T>(
  topic: string,
  listener: (message: T) => void,
): () => void;
function subscribe(topic: string, listener: (message: never) => void) {
  const listeners = topics.get(topic) ?? new Set();
  listeners.add(listener as (message: unknown) => void);
  topics.set(topic, listeners);
  return () => {
    listeners.delete(listener as (message: unknown) => void);
  };
}

function publish(topic: string, message: unknown) {
  const listeners = topics.get(topic) ?? [];
  for (const listener of listeners) listener(message);
}

export const messages = { subscribe, publish };
