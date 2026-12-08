import { ApiError, api } from "@shell/api";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createMicroFrontend } from "../micro-frontend/create";
import { recordingTelemetry } from "../micro-frontend/test-telemetry";
import { orderEntryServices } from "../services/order-entry-services";
import type { OrderEntry } from "./elements";
import "./elements";
import { orderEntry } from "./order-entry";

const container = document.createElement("div");
document.body.append(container);
let unmount: () => void;
const notifications = { success: vi.fn(), error: vi.fn() };

beforeEach(() => {
  vi.spyOn(api, "stream").mockReturnValue(() => {});
});

afterEach(() => {
  unmount?.();
  vi.restoreAllMocks();
});

// Submits a bid for 10 at 55 through the form and waits for it to settle
async function submitBid() {
  const telemetry = recordingTelemetry();
  unmount = createMicroFrontend(orderEntry, container, {
    services: orderEntryServices,
    shell: {
      notifications,
      messages: { subscribe: () => () => {} },
      telemetry,
    },
    initialState: { instrumentId: "VOD.L" },
  });
  const element = container.querySelector<OrderEntry>("order-entry")!;
  await element.updateComplete;
  const form = element.shadowRoot!.querySelector("form")!;
  (form.elements.namedItem("price") as HTMLInputElement).value = "55";
  (form.elements.namedItem("quantity") as HTMLInputElement).value = "10";
  form.requestSubmit();
  const span = () =>
    telemetry.spans.find(({ name }) => name === "order-entry.submitBid");
  await expect.poll(() => span()?.ended).toBe(true);
  return { span: span()!, spans: telemetry.spans, counts: telemetry.counts };
}

// #region error-codes
test("records the error code when a bid is rejected", async () => {
  vi.spyOn(api, "post").mockRejectedValue(
    new ApiError("Rejected", 422, "QUANTITY_LIMIT_EXCEEDED"),
  );

  const { span, counts } = await submitBid();

  expect(span.errorCode).toBe("QUANTITY_LIMIT_EXCEEDED");
  expect(counts).toContainEqual({
    name: "order-entry.bids-rejected",
    attributes: { code: "QUANTITY_LIMIT_EXCEEDED" },
  });
  expect(notifications.error).toHaveBeenCalledWith(
    "Bid could not be submitted",
  );
});
// #endregion

test("records HTTP_503 when the error has no code", async () => {
  vi.spyOn(api, "post").mockRejectedValue(new ApiError("Unavailable", 503));

  const { span } = await submitBid();

  expect(span.errorCode).toBe("HTTP_503");
});

test("counts a submitted bid", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ orderId: "order-1" });

  const { span, counts } = await submitBid();

  expect(span.errorCode).toBeUndefined();
  expect(counts).toContainEqual({
    name: "order-entry.bids-submitted",
    attributes: undefined,
  });
});

test("records the instrument on the bid's span", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ orderId: "order-1" });

  const { span } = await submitBid();

  expect(span.attributes).toMatchObject({ instrumentId: "VOD.L" });
});

test("records the order ID on the span of an accepted bid", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ orderId: "order-1" });

  const { span } = await submitBid();

  expect(span.attributes).toMatchObject({ orderId: "order-1" });
});

test("traces showing an accepted bid, linked to the bid's span", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ orderId: "order-1" });

  const { span, spans } = await submitBid();

  const render = () =>
    spans.find(({ name }) => name === "order-entry-bids.render");
  await expect.poll(() => render()?.ended).toBe(true);
  expect(render()!.links).toEqual([span]);
});

test("doesn't trace showing bids when a bid is rejected", async () => {
  vi.spyOn(api, "post").mockRejectedValue(new ApiError("Unavailable", 503));

  const { spans } = await submitBid();
  await container.querySelector<OrderEntry>("order-entry")!.updateComplete;

  expect(spans.map(({ name }) => name)).toEqual(["order-entry.submitBid"]);
});
