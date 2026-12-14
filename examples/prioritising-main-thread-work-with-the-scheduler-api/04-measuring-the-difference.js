const telemetry = { count() {} };

// #region measure
// Long frames, and the script that made each one long
new PerformanceObserver((list) => {
  for (const frame of list.getEntries()) {
    const [script] = frame.scripts.toSorted((a, b) => b.duration - a.duration);
    telemetry.count("long-animation-frame", {
      duration: frame.duration,
      blockingDuration: frame.blockingDuration,
      script: script?.sourceFunctionName || script?.invoker,
    });
  }
}).observe({ type: "long-animation-frame", buffered: true });

// Interactions slower than 40ms, split into the time spent waiting and handling
new PerformanceObserver((list) => {
  for (const event of list.getEntries()) {
    if (event.interactionId) {
      telemetry.count("interaction", {
        name: event.name,
        duration: event.duration,
        inputDelay: event.processingStart - event.startTime,
      });
    }
  }
}).observe({ type: "event", durationThreshold: 40 });
// #endregion
