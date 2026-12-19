const options = document.querySelector("form.report-options");
const report = document.querySelector("section.pnl-report");
const orderEntry = document.querySelector("form.order-entry");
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

function showLoading(isLoading) {
  report.classList.toggle("loading", isLoading);
}

function onPriorityChange(event) {
  // The render waits while it's in the background, so show it's loading
  showLoading(event.target.priority === "background");
}

options.addEventListener("change", async (event) => {
  const { groupBy, currency } = Object.fromEntries(
    new FormData(event.currentTarget),
  );
  // A report for the options chosen before is out of date, so stop rendering it
  controller?.abort();
  controller = new TaskController();
  const { signal } = controller;
  signal.addEventListener("prioritychange", onPriorityChange);
  const rows = await worker.build({ groupBy, currency });
  try {
    await scheduler.postTask(() => renderReport(rows), { signal });
    signal.removeEventListener("prioritychange", onPriorityChange);
    showLoading(false);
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

// Entering an order matters more than the report
orderEntry.addEventListener("focusin", () => {
  controller?.setPriority("background");
});

orderEntry.addEventListener("focusout", (event) => {
  // Moving between the form's own fields doesn't leave it
  if (!orderEntry.contains(event.relatedTarget)) {
    controller?.setPriority("user-visible");
  }
});
// #endregion
