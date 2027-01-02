import { html } from "lit";
import { expect, fn, within } from "storybook/test";
import preview from "../.storybook/preview.js";
import "@ds/core/define/button.js";

const meta = preview.meta({
  title: "Button/Tests/Interaction",
  component: "ds-button",
});

const onSubmit = fn((event: SubmitEvent) => event.preventDefault());

export const Submit = meta.story({
  render: () => html`
    <form @submit=${onSubmit}>
      <ds-button type="submit">Save</ds-button>
    </form>
  `,
  play: async ({ canvasElement, userEvent }) => {
    const { renderRoot } = canvasElement.querySelector("ds-button")!;
    const button = within(renderRoot as HTMLElement).getByRole("button", {
      name: "Save",
    });

    await userEvent.click(button);

    await expect(onSubmit).toHaveBeenCalledOnce();
  },
});
