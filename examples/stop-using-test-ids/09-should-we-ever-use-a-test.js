import { expect, test } from "@playwright/test";

// #region test
test("opens terms and conditions", async ({ page }) => {
  const button = page.getByTestId("view-terms-button");

  await expect(button).toHaveRole("button");
  await expect(button).toHaveAccessibleName("View terms and conditions");

  await button.click();

  const dialog = page.getByTestId("view-terms-dialog");

  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveRole("dialog");
  await expect(dialog).toHaveAccessibleName("Terms and conditions");
});
// #endregion
