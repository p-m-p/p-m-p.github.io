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
options.addEventListener("change", async (event) => {
  const { groupBy, currency } = Object.fromEntries(
    new FormData(event.currentTarget),
  );
  report.ariaBusy = "true";
  const rows = await worker.build({ groupBy, currency });
  await renderReport(rows);
  report.ariaBusy = "false";
});

async function renderReport(rows) {
  renderChart(rows);
  // Lets input run and the chart paint before the grid renders
  await scheduler.yield();
  renderGrid(rows);
}
// #endregion
