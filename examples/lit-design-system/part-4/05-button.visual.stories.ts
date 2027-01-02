// #region default
import { html } from "lit";
import { colors, variants } from "@ds/core/button.js";
import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";

const meta = preview.meta({
  title: "Button/Tests/Visual",
  component: "ds-button",
});

export const Default = meta.story({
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
export const Hover = Default.extend({
  parameters: { pseudo: { hover: true } },
});

export const Focus = Default.extend({
  parameters: { pseudo: { focusVisible: true } },
});
// #endregion
