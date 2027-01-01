// #region submit
import { html } from "lit";
import { expect, fn, within } from "storybook/test";
import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";
// #endregion
// #region visual
import { colors, variants } from "@ds/core/button.js";

// #endregion
// #region submit

const meta = preview.meta({
  title: "Button/Tests",
  component: "ds-button",
});
// #endregion

// #region visual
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

// #region states
export const Hover = Visual.extend({
  parameters: { pseudo: { hover: true } },
});

export const Focus = Visual.extend({
  parameters: { pseudo: { focusVisible: true } },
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
