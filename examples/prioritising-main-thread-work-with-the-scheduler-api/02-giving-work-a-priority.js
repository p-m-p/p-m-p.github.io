const telemetry = { count() {} };

// #region priority
// Nobody is waiting for telemetry, so everything else can go first
function report(name, attributes) {
  scheduler.postTask(() => telemetry.count(name, attributes), {
    priority: "background",
  });
}
// #endregion

report("ticket.opened", { instrument: "VOD.L" });
