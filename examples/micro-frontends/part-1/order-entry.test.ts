import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { OrderEntry } from "./order-entry/order-entry";
import "./order-entry/order-entry";
import { mountOrderEntry } from "./shell-adapter/mount-order-entry";

const container = document.createElement("div");
document.body.append(container);
let unmount: () => void;

// Stands in for the backend, so bids succeed unless a test says otherwise
beforeEach(() => {
  vi.spyOn(api, "post").mockResolvedValue({});
});

afterEach(() => {
  unmount?.();
  vi.restoreAllMocks();
});

async function render() {
  unmount = mountOrderEntry(container, "VOD.L");
  const element = container.querySelector<OrderEntry>("order-entry")!;
  await element.updateComplete;
  return {
    form: element.shadowRoot!.querySelector("form")!,
    button: element.shadowRoot!.querySelector("button")!,
  };
}

// Submits a bid for 10 at 55
function submit(form: HTMLFormElement) {
  (form.elements.namedItem("price") as HTMLInputElement).value = "55";
  (form.elements.namedItem("quantity") as HTMLInputElement).value = "10";
  form.requestSubmit();
}

test("submits a bid for the selected instrument", async () => {
  const post = vi.spyOn(api, "post");
  const success = vi.spyOn(notifications, "success");
  const { form } = await render();

  messages.publish("instrument-selected", { instrumentId: "BARC.L" });
  submit(form);

  await expect
    .poll(() => success.mock.calls)
    .toEqual([["Bid submitted at 55"]]);
  expect(post).toHaveBeenCalledWith("/orders/bids", {
    instrumentId: "BARC.L",
    price: 55,
    quantity: 10,
  });
});

test("disables the form while a bid is submitting", async () => {
  let resolve!: () => void;
  vi.spyOn(api, "post").mockReturnValue(
    new Promise((r) => (resolve = () => r({}))),
  );
  const { form, button } = await render();

  submit(form);
  await expect.poll(() => button.disabled).toBe(true);

  resolve();
  await expect.poll(() => button.disabled).toBe(false);
});

test("notifies the user when a bid fails", async () => {
  vi.spyOn(api, "post").mockRejectedValue(new Error("422"));
  const error = vi.spyOn(notifications, "error");
  const { form } = await render();

  submit(form);

  await expect
    .poll(() => error.mock.calls)
    .toEqual([["Bid could not be submitted"]]);
});

test("removes the micro-frontend when unmounted", async () => {
  await render();
  unmount();
  expect(container.children).toHaveLength(0);
});
