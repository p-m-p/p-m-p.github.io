const options = document.querySelector("form.report-options");
const report = document.querySelector("section.pnl-report");
// Works out the report's data in a worker, off the main thread
const worker = {
  build: async ({ groupBy }) => [{ name: groupBy, pnl: 1200 }],
};

function renderChart(rows) {
  report.querySelector("figure").dataset.rows = JSON.stringify(rows);
}

function renderGrid(rows) {
  report.querySelector("tbody").replaceChildren(
    ...rows.map(({ name, pnl }) => {
      const row = document.createElement("tr");
      row.append(name, pnl.toFixed(2));
      return row;
    }),
  );
}

// #region report
let controller;

function reportPriority() {
  // Nobody can see the report while the tab is hidden
  return document.hidden ? "background" : "user-visible";
}

options.addEventListener("change", async (event) => {
  const { groupBy, currency } = Object.fromEntries(
    new FormData(event.currentTarget),
  );
  report.ariaBusy = "true";
  // A report for the options chosen before is out of date, so stop rendering it
  controller?.abort();
  controller = new TaskController({ priority: reportPriority() });
  const { signal } = controller;
  const rows = await worker.build({ groupBy, currency });
  try {
    await scheduler.postTask(() => renderReport(rows), { signal });
    report.ariaBusy = "false";
  } catch (error) {
    if (error.name !== "AbortError") {
      throw error;
    }
  }
});

async function renderReport(rows) {
  renderChart(rows);
  // Lets input run and the chart paint before the grid renders
  await scheduler.yield();
  renderGrid(rows);
}

document.addEventListener("visibilitychange", () => {
  controller?.setPriority(reportPriority());
});
// #endregion
