const telemetry = { count() {} };

// #region priority
// Nobody is waiting for telemetry, so everything else can go first
function record(name, attributes) {
  scheduler.postTask(() => telemetry.count(name, attributes), {
    priority: "background",
  });
}
// #endregion

record("pnl-report.options-changed", { groupBy: "book", currency: "USD" });
