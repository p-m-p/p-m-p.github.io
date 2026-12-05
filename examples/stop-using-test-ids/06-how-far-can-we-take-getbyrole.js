import { expect, test } from "@playwright/test";

// #region test
test("navigates to home page from main navigation", async ({ page }) => {
  await page.getByTestId("nav-home-link").click();
  await expect(page).toHaveURL("/");
});
// #endregion
