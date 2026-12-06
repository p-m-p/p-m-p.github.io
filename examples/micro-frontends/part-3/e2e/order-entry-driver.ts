// e2e/order-entry-driver.ts
import type { Page } from "@playwright/test";

// A page object for order entry, the same in every tier
export function orderEntryDriver(page: Page) {
  const orderEntry = page.locator("order-entry");

  return {
    price: () => orderEntry.locator("order-entry-price output"),
    async submitBid({ price, quantity }: { price: number; quantity: number }) {
      await orderEntry.getByLabel("Bid price").fill(String(price));
      await orderEntry.getByLabel("Quantity").fill(String(quantity));
      await orderEntry.getByRole("button", { name: "Submit bid" }).click();
    },
    // What order entry tells the user through the shell's notifications
    notifications: () => page.getByRole("alert"),
  };
}
