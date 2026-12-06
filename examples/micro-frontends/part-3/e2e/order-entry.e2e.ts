// e2e/order-entry.e2e.ts
import { expect, test } from "./fixtures";

test.describe("bid submission", () => {
  test.beforeEach(async ({ mount }) => {
    await mount();
  });

  test("submits a bid up to the instrument's quantity limit", async ({
    setup,
    driver,
  }) => {
    const { maxQuantity } = await setup.instrumentSelected();
    await driver.submitBid({ price: 55, quantity: maxQuantity });

    await expect(driver.notifications().last()).toHaveText(
      "Bid submitted at 55",
    );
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
});
