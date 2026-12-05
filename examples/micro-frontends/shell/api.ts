// A fake of the shell's REST API client. Tests replace `post` with a spy and
// push data to streams with `emit`.
const streams = new Map<string, Set<(data: unknown) => void>>();

export const api = {
  async post(_url: string, _body: unknown): Promise<unknown> {
    return {};
  },

  stream<T>(url: string, listener: (data: T) => void) {
    const listeners = streams.get(url) ?? new Set();
    listeners.add(listener as (data: unknown) => void);
    streams.set(url, listeners);
    return () => {
      listeners.delete(listener as (data: unknown) => void);
    };
  },
};

export type Api = typeof api;

export function emit(url: string, data: unknown) {
  const listeners = streams.get(url) ?? [];
  for (const listener of listeners) listener(data);
}
