// #region tracing
// e2e/order-entry.telemetry.e2e.ts
import { budgets } from "./budgets";
import { expect, test } from "./telemetry-fixtures";

test.beforeEach(async ({ mount }) => {
  await mount();
});

test.describe("tracing", () => {
  test("traces a bid from the action to the request", async ({
    setup,
    driver,
    telemetry,
    page,
  }) => {
    const { instrumentId, maxQuantity } = await setup.instrumentSelected();
    const request = page.waitForRequest("**/orders/bids");

    await driver.submitBid({ price: 55, quantity: maxQuantity });
    await expect(driver.notifications().last()).toHaveText(
      "Bid submitted at 55",
    );

    const spans = await telemetry.spans();
    const bid = spans.find(({ name }) => name === "order-entry.submitBid")!;
    expect(bid.attributes).toEqual({ instrumentId });
    expect(bid.errorCode).toBeUndefined();
    // The form's update is linked to the bid that caused it
    expect(spans).toContainEqual(
      expect.objectContaining({
        name: "order-entry.render",
        links: [bid.spanId],
      }),
    );
    // The request carries the bid's trace to the backend
    const bidRequest = await request;
    const { traceparent } = bidRequest.headers();
    expect(traceparent).toContain(bid.traceId);
  });
});
// #endregion

// #region performance
test.describe("performance", () => {
  test("submits a bid within budget", async ({ setup, driver, telemetry }) => {
    const { maxQuantity } = await setup.instrumentSelected();

    await driver.submitBid({ price: 55, quantity: maxQuantity });
    await expect(driver.notifications().last()).toHaveText(
      "Bid submitted at 55",
    );

    const spans = await telemetry.spans();
    for (const { name, durationMs } of spans) {
      const budget = budgets[name];
      if (budget) expect(durationMs, name).toBeLessThan(budget);
    }
  });

  test("renders the form and not the price for a bid", async ({
    page,
    setup,
    driver,
    telemetry,
  }) => {
    const { maxQuantity } = await setup.instrumentSelected();
    // Wait for a price to tick, which shouldn't be traced
    await expect(page.locator("order-entry-price")).not.toHaveText("–");

    await driver.submitBid({ price: 55, quantity: maxQuantity });
    await expect(driver.notifications().last()).toHaveText(
      "Bid submitted at 55",
    );

    const spans = await telemetry.spans();
    const names = spans.map(({ name }) => name);
    expect(names).toContain("order-entry.render");
    expect(names).not.toContain("order-entry-price.render");
  });
});
// #endregion

// #region error-codes
test.describe("error codes", () => {
  test("records the error code for a bid over the limit", async ({
    setup,
    driver,
    telemetry,
  }) => {
    const { maxQuantity } = await setup.instrumentSelected();

    await driver.submitBid({ price: 55, quantity: maxQuantity + 1 });
    await expect(driver.notifications().last()).toHaveText(
      "Bid could not be submitted",
    );

    const spans = await telemetry.spans();
    expect(spans).toContainEqual(
      expect.objectContaining({
        name: "order-entry.submitBid",
        errorCode: "QUANTITY_LIMIT_EXCEEDED",
      }),
    );
    expect(await telemetry.counts()).toContainEqual({
      name: "order-entry.bids-rejected",
      attributes: { code: "QUANTITY_LIMIT_EXCEEDED" },
      value: 1,
    });
  });

  test("records the error code when the orders service is unavailable", async ({
    setup,
    driver,
    telemetry,
  }) => {
    await setup.unavailableInstrumentSelected();

    await driver.submitBid({ price: 55, quantity: 1 });
    await expect(driver.notifications().last()).toHaveText(
      "Bid could not be submitted",
    );

    expect(await telemetry.spans()).toContainEqual(
      expect.objectContaining({
        name: "order-entry.submitBid",
        errorCode: "SERVICE_UNAVAILABLE",
      }),
    );
    expect(await telemetry.counts()).toContainEqual({
      name: "order-entry.bids-rejected",
      attributes: { code: "SERVICE_UNAVAILABLE" },
      value: 1,
    });
  });
});
// #endregion
