// #region visual
import { html } from "lit";
// #endregion
// #region submit
import { expect, fn, within } from "storybook/test";
// #endregion
// #region visual
import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";

const colors = ["primary", "secondary", "positive", "negative"];
const variants = ["filled", "outlined", "text"];

const meta = preview.meta({
  title: "Button/Tests",
  component: "ds-button",
});

export const Visual = meta.story({
  render: () => html`
    ${colors.map((color) =>
      variants.map(
        (variant) => html`
          <ds-button color=${color} variant=${variant}>Save</ds-button>
        `,
      ),
    )}
  `,
});
// #endregion

// #region submit

export const Submit = meta.story({
  args: { onSubmit: fn((event) => event.preventDefault()) },
  render: ({ onSubmit }) => html`
    <form @submit=${onSubmit}>
      <ds-button type="submit">Save</ds-button>
    </form>
  `,
  play: async ({ args, canvasElement, userEvent }) => {
    const { shadowRoot } = canvasElement.querySelector("ds-button");
    const button = within(shadowRoot).getByRole("button", { name: "Save" });

    await userEvent.click(button);

    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
});
// #endregion
