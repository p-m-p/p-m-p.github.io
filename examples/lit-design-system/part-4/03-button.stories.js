import { html } from "lit";
import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";

const colors = ["primary", "secondary", "positive", "negative"];
const variants = ["filled", "outlined", "text"];

const meta = preview.meta({
  component: "ds-button",
  args: { "default-slot": "Save" },
});

export const Filled = meta.story();

export const Outlined = meta.story({
  args: { variant: "outlined" },
});

export const Negative = meta.story({
  args: { color: "negative" },
});

export const Disabled = meta.story({
  args: { disabled: true },
});

export const ColorsAndVariants = meta.story({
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
