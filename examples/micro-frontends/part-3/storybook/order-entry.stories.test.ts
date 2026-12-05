import { afterEach, expect, test, vi } from "vitest";
import type { OrderEntry, OrderEntryPrice } from "../order-entry/elements";
import meta, * as stories from "./order-entry.stories";
import type { StoryInputs } from "./order-entry.stories";
import { shell } from "./render";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

// Renders a story the way Storybook does, with its args over the defaults
async function render(story: { args?: object }) {
  const inputs = { ...meta.args, ...story.args } as StoryInputs;
  const container = meta.render!(inputs, {} as never) as HTMLElement;
  document.body.append(container);
  const orderEntry = container.querySelector<OrderEntry>("order-entry")!;
  await orderEntry.updateComplete;
  const root = orderEntry.shadowRoot!;
  return {
    form: root.querySelector("form")!,
    button: root.querySelector("button")!,
    price: () =>
      root
        .querySelector<OrderEntryPrice>("order-entry-price")!
        .shadowRoot!.querySelector("output")!.textContent,
  };
}

test("shows a price without a backend", async () => {
  const { price } = await render(stories.Default);
  await expect.poll(price).toBe("101");
});

test("shows a bid mid-submission", async () => {
  const { button } = await render(stories.Submitting);
  await expect.poll(() => button.disabled).toBe(true);
});

test("notifies the user when a bid is rejected", async () => {
  const error = vi.spyOn(shell.notifications, "error");
  const { form } = await render(stories.RejectedBid);

  (form.elements.namedItem("price") as HTMLInputElement).value = "55";
  (form.elements.namedItem("quantity") as HTMLInputElement).value = "10";
  form.requestSubmit();

  await expect
    .poll(() => error.mock.calls)
    .toEqual([["Bid could not be submitted"]]);
});

test("ticks the price", async () => {
  vi.useFakeTimers();
  const { price } = await render(stories.TickingPrice);
  vi.advanceTimersByTime(500);
  vi.useRealTimers();
  await expect.poll(price).not.toBe("101");
});
