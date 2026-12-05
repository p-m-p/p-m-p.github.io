// e2e/order-entry.e2e.ts
import type { Page } from "@playwright/test";
import { testData } from "../test-data";
import { expect, test } from "./fixtures";

async function submitBid(page: Page, price: number, quantity: number) {
  await page.getByLabel("Bid price").fill(String(price));
  await page.getByLabel("Quantity").fill(String(quantity));
  await page.getByRole("button", { name: "Submit bid" }).click();
}

test.beforeEach(async ({ orderEntry }) => {
  await orderEntry.mount("VOD.L");
});

test("shows a price for the selected instrument", async ({ page }) => {
  // Prices are live in the shell, so the spec can't expect a particular one
  await expect(page.locator("order-entry-price output")).toHaveText(/\d/);
});

test("submits a bid for the selected instrument", async ({
  page,
  orderEntry,
}) => {
  await orderEntry.selectInstrument("BARC.L");
  await submitBid(page, 55, 10);

  await expect(orderEntry.notifications().last()).toHaveText(
    "Bid submitted at 55",
  );
});

test("rejects a bid over the quantity limit", async ({ page, orderEntry }) => {
  await submitBid(page, 101, testData.limits.maxQuantity + 1);

  await expect(orderEntry.notifications().last()).toHaveText(
    "Bid could not be submitted",
  );
});
