const panel = document.querySelector("details.risk");
const output = panel.querySelector("output");

function valuePositions(prices) {
  return prices.map(({ ask }) => ask);
}

function sumByCurrency(values) {
  return values.reduce((total, value) => total + value, 0);
}

function checkLimits(exposure) {
  return { exposure, isOverLimit: exposure > 1_000_000 };
}

// #region cancel
let controller;

function riskPriority() {
  // Nobody can see the result while the panel is collapsed
  return panel.open ? "user-visible" : "background";
}

async function calculateRisk(prices) {
  const values = valuePositions(prices);
  await scheduler.yield();
  const exposure = sumByCurrency(values);
  await scheduler.yield();
  return checkLimits(exposure);
}

async function recalculateRisk(prices) {
  // A recalculation for older prices is out of date, so stop it
  controller?.abort();
  controller = new TaskController({ priority: riskPriority() });
  try {
    const risk = await scheduler.postTask(() => calculateRisk(prices), {
      signal: controller.signal,
    });
    output.textContent = risk.exposure.toFixed(0);
  } catch (error) {
    if (error.name !== "AbortError") {
      throw error;
    }
  }
}

panel.addEventListener("toggle", () => {
  controller?.setPriority(riskPriority());
});
// #endregion

await recalculateRisk([{ instrument: "VOD.L", bid: 0.72, ask: 0.73 }]);
