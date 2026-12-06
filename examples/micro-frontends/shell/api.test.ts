import { afterEach, expect, test, vi } from "vitest";
import { ApiError, api } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("throws an ApiError with the status and error code", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({ code: "QUANTITY_LIMIT_EXCEEDED" }, { status: 422 }),
    ),
  );

  const request = api.post("/orders/bids", {});

  await expect(request).rejects.toBeInstanceOf(ApiError);
  await expect(request).rejects.toMatchObject({
    status: 422,
    code: "QUANTITY_LIMIT_EXCEEDED",
  });
});

test("throws an ApiError without a code for a body that isn't JSON", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("Service Unavailable", { status: 503 })),
  );

  const request = api.post("/orders/bids", {});

  await expect(request).rejects.toBeInstanceOf(ApiError);
  await expect(request).rejects.toMatchObject({ status: 503, code: undefined });
});
