// e2e/mock-backend.ts
import type { Page } from "@playwright/test";
import type { Bid } from "../order-entry/port";
import { mockData } from "./mock-data";

// Answers the harness's requests from the mock data, at the network, so the
// shell's REST client and order entry's services run as they do in the app
export async function mockBackend(page: Page) {
  await page.route("**/orders/bids", async (route) => {
    const { instrumentId, quantity } = route.request().postDataJSON() as Bid;
    const { maxQuantity, unavailable } = mockData.instruments.find(
      (instrument) => instrument.instrumentId === instrumentId,
    )!;
    if (unavailable) {
      await route.fulfill({
        status: 503,
        json: { code: "SERVICE_UNAVAILABLE" },
      });
      return;
    }
    if (quantity > maxQuantity) {
      await route.fulfill({
        status: 422,
        json: { code: "QUANTITY_LIMIT_EXCEEDED" },
      });
      return;
    }
    await route.fulfill({ status: 201, json: { orderId: "order-1" } });
  });

  await page.routeWebSocket("**/prices", (socket) => {
    // Send every instrument's price on a steady tick, like the live stream
    const timer = setInterval(() => {
      for (const { instrumentId, price } of mockData.instruments) {
        socket.send(JSON.stringify({ instrumentId, price }));
      }
    }, 100);
    socket.onClose(() => clearInterval(timer));
  });
}
