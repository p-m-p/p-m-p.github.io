// e2e/order-entry.e2e.ts
import { expect, test } from "./fixtures";

test.beforeEach(async ({ tier }) => {
  await tier.mount();
});

test("shows a price for the selected instrument", async ({
  tier,
  orderEntry,
}) => {
  await tier.setup.instrumentSelected();

  // Prices are live in the shell, so the spec can't expect a particular one
  await expect(orderEntry.price()).toHaveText(/\d/);
});

test("submits a bid for the selected instrument", async ({
  tier,
  orderEntry,
}) => {
  await tier.setup.instrumentSelected();
  await orderEntry.submitBid({ price: 55, quantity: 10 });

  await expect(orderEntry.notifications().last()).toHaveText(
    "Bid submitted at 55",
  );
});

test("rejects a bid over the instrument's quantity limit", async ({
  tier,
  orderEntry,
}) => {
  const { maxQuantity } = await tier.setup.instrumentSelected();
  await orderEntry.submitBid({ price: 55, quantity: maxQuantity + 1 });

  await expect(orderEntry.notifications().last()).toHaveText(
    "Bid could not be submitted",
  );
});
