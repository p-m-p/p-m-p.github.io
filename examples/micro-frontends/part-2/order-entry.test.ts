import { api } from "@shell/api";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { LitElement } from "lit";
import type { OrderEntry, OrderEntryPrice } from "./order-entry/elements";
import "./order-entry/elements";
import { mountOrderEntry } from "./shell-adapter/mount-order-entry";

const container = document.createElement("div");
document.body.append(container);
let unmount: () => void;

// Stands in for the backend: bids succeed, and tests send prices with
// `sendPrice`
const streams = new Set<(data: unknown) => void>();
function sendPrice(tick: { instrumentId: string; price: number }) {
  for (const listener of streams) listener(tick);
}

beforeEach(() => {
  vi.spyOn(api, "post").mockResolvedValue({});
  vi.spyOn(api, "stream").mockImplementation((_url, listener) => {
    streams.add(listener as (data: unknown) => void);
    return () => streams.delete(listener as (data: unknown) => void);
  });
});

afterEach(() => {
  unmount?.();
  vi.restoreAllMocks();
});

async function render() {
  unmount = mountOrderEntry(container, "VOD.L");
  const orderEntry = container.querySelector<OrderEntry>("order-entry")!;
  await orderEntry.updateComplete;
  const price =
    orderEntry.shadowRoot!.querySelector<OrderEntryPrice>("order-entry-price")!;
  await price.updateComplete;
  return {
    orderEntry,
    form: orderEntry.shadowRoot!.querySelector("form")!,
    button: orderEntry.shadowRoot!.querySelector("button")!,
    price: () => price.shadowRoot!.querySelector("output")!.textContent,
  };
}

// Counts how many times an element updates
function countUpdates(element: LitElement) {
  let count = 0;
  const updated = element["updated"].bind(element);
  element["updated"] = (changedProperties) => {
    count += 1;
    updated(changedProperties);
  };
  return () => count;
}

// Submits a bid for 10 at 55
function submit(form: HTMLFormElement) {
  (form.elements.namedItem("price") as HTMLInputElement).value = "55";
  (form.elements.namedItem("quantity") as HTMLInputElement).value = "10";
  form.requestSubmit();
}

test("shows the price of the selected instrument", async () => {
  const { price } = await render();

  sendPrice({ instrumentId: "VOD.L", price: 101 });
  sendPrice({ instrumentId: "BARC.L", price: 55 });

  await expect.poll(price).toBe("101");
});

test("only updates the price element when the price changes", async () => {
  const { orderEntry, price } = await render();
  const orderEntryUpdates = countUpdates(orderEntry);

  sendPrice({ instrumentId: "VOD.L", price: 101 });
  sendPrice({ instrumentId: "VOD.L", price: 102 });
  await expect.poll(price).toBe("102");

  expect(orderEntryUpdates()).toBe(0);
});

test("ignores prices for an instrument that's no longer selected", async () => {
  const { price } = await render();

  messages.publish("instrument-selected", { instrumentId: "BARC.L" });
  sendPrice({ instrumentId: "VOD.L", price: 101 });
  await expect.poll(price).toBe("–");

  sendPrice({ instrumentId: "BARC.L", price: 55 });
  await expect.poll(price).toBe("55");
});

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

test("stops listening to the shell when unmounted", async () => {
  const { price } = await render();
  const output = price;
  unmount();

  sendPrice({ instrumentId: "VOD.L", price: 101 });
  messages.publish("instrument-selected", { instrumentId: "BARC.L" });

  expect(container.children).toHaveLength(0);
  expect(output()).toBe("–");
});
