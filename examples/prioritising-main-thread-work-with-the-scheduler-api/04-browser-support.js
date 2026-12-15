// #region fallback
// Without the Scheduler API, yielding still lets input run, but nothing has a
// priority over other tasks
export function yieldToMain() {
  return globalThis.scheduler?.yield
    ? scheduler.yield()
    : new Promise((resolve) => setTimeout(resolve, 0));
}

export function postTask(callback, priority) {
  return globalThis.scheduler?.postTask
    ? scheduler.postTask(callback, { priority })
    : new Promise((resolve) => setTimeout(() => resolve(callback()), 0));
}
// #endregion
