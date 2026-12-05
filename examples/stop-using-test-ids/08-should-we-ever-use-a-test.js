import { expect, test } from "@playwright/test";

// #region test
test("opens terms and conditions", async ({ page }) => {
  await page
    .getByTestId("terms-and-conditions")
    .getByRole("button", { name: "View terms and conditions" })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Terms and conditions" }),
  ).toBeVisible();
});
// #endregion
