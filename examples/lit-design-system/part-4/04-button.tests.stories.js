// #region visual
import { html } from "lit";
// #endregion
// #region submit
import { expect, fn } from "storybook/test";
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
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Save"));

    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
});
// #endregion
