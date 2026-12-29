// #region submit
import { html, render } from "lit";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import "@ds/core/define/button.js";

function renderForm(button) {
  const onSubmit = vi.fn((event) => event.preventDefault());
  render(html`<form @submit=${onSubmit}>${button}</form>`, document.body);
  return onSubmit;
}

test("submits the form it's in", async () => {
  const onSubmit = renderForm(html`<ds-button type="submit">Save</ds-button>`);

  await page.getByRole("button", { name: "Save" }).click();

  expect(onSubmit).toHaveBeenCalledOnce();
});
// #endregion

// #region keyboard
test("submits the form from the keyboard", async () => {
  const onSubmit = renderForm(html`<ds-button type="submit">Save</ds-button>`);

  await userEvent.tab();
  await userEvent.keyboard("{Enter}");

  expect(onSubmit).toHaveBeenCalledOnce();
});
// #endregion
