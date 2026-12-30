import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";

const meta = preview.meta({
  title: "Button",
  component: "ds-button",
});

export const Playground = meta.story({
  args: { "default-slot": "Save" },
});
