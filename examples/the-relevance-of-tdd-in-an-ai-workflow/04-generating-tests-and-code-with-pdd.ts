/* eslint-disable unicorn/name-replacements -- shown as Claude generated it */
export function lazyInit<T>(fn: () => T): () => T {
  let instance: T | undefined;

  return () => {
    if (!instance) {
      instance = fn();
    }
    return instance;
  };
}
