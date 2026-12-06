// e2e/order-entry.e2e.ts
import { expect, test } from "./fixtures";

test.beforeEach(async ({ mount }) => {
  await mount();
});

test("shows a price for the selected instrument", async ({ setup, driver }) => {
  await setup.instrumentSelected();

  // Prices are live in the shell, so the spec can't expect a particular one
  await expect(driver.price()).toHaveText(/\d/);
});

test("submits a bid for the selected instrument", async ({ setup, driver }) => {
  await setup.instrumentSelected();
  await driver.submitBid({ price: 55, quantity: 10 });

  await expect(driver.notifications().last()).toHaveText("Bid submitted at 55");
});

test("rejects a bid over the instrument's quantity limit", async ({
  setup,
  driver,
}) => {
  const { maxQuantity } = await setup.instrumentSelected();
  await driver.submitBid({ price: 55, quantity: maxQuantity + 1 });

  await expect(driver.notifications().last()).toHaveText(
    "Bid could not be submitted",
  );
});
