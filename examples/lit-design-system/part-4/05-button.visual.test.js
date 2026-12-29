// #region rest
import { html, render } from "lit";
import { expect, test } from "vitest";
// #endregion
// #region hover
import { page } from "vitest/browser";

// #endregion
// #region rest
import "@ds/core/variables.css";
import "@ds/core/define/button.js";

const colors = ["primary", "secondary", "positive", "negative"];
const variants = ["filled", "outlined", "text"];

test("every color and variant", async () => {
  render(
    colors.map((color) =>
      variants.map(
        (variant) => html`
          <ds-button color=${color} variant=${variant}>Save</ds-button>
        `,
      ),
    ),
    document.body,
  );

  await expect(document.body).toMatchScreenshot("button");
});
// #endregion

// #region hover
const buttons = colors.flatMap((color) =>
  variants.map((variant) => ({ color, variant })),
);

test.for(buttons)("$color $variant hover", async ({ color, variant }) => {
  render(
    html`<ds-button color=${color} variant=${variant}>Save</ds-button>`,
    document.body,
  );

  await page.getByRole("button", { name: "Save" }).hover();

  await expect(document.body).toMatchScreenshot(`${color}-${variant}-hover`);
});
// #endregion
