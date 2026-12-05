import { expect, test } from "./fixtures.js";

// #region test
test("navigates to home page from main navigation", async ({ page, t }) => {
  await page
    .getByRole("navigation", { name: t("navigation.label") })
    .getByRole("link", { name: t("navigation.links.home") })
    .click();
  await expect(page).toHaveURL("/");
});
// #endregion
