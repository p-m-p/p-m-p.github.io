// order-entry/order-entry.ts
import { createContext } from "@lit/context";
import type {
  MicroFrontendDefinition,
  MicroFrontendPort,
} from "../micro-frontend/port";
import {
  OrderError,
  type OrderEntryActions,
  type OrderEntryServices,
  type OrderEntryState,
} from "./port";

export const orderEntryContext = createContext<
  MicroFrontendPort<OrderEntryState, OrderEntryActions>
>(Symbol("order-entry"));

export const orderEntry: MicroFrontendDefinition<
  OrderEntryState,
  OrderEntryActions,
  OrderEntryServices
> = {
  tagName: "order-entry",
  context: orderEntryContext,
  initialState: { instrumentId: "", isSubmitting: false, bids: [] },

  actions: ({ getState, setState, services, shell }) => ({
    async submitBid(price, quantity) {
      const { instrumentId } = getState();
      const bid = { instrumentId, price, quantity };
      const span = shell.telemetry.startSpan("order-entry.submitBid", {
        attributes: { instrumentId },
      });
      setState({ isSubmitting: true });
      try {
        // Runs the request in the span, so it carries the bid's trace context
        const orderId = await span.run(() => services.orders.submitBid(bid));
        span.setAttribute("orderId", orderId);
        setState({ bids: [...getState().bids, bid], lastBidSpan: span });
        shell.notifications.success(`Bid submitted at ${price}`);
        shell.telemetry.count("order-entry.bids-submitted");
      } catch (error) {
        const code = error instanceof OrderError ? error.code : "UNKNOWN";
        span.error(code);
        shell.telemetry.count("order-entry.bids-rejected", { code });
        shell.notifications.error("Bid could not be submitted");
      } finally {
        setState({ isSubmitting: false });
        span.end();
      }
    },
  }),

  connect: ({ getState, setState, services, shell }) => {
    const unsubscribePrices = services.prices.subscribe(
      ({ instrumentId, price }) => {
        // Ignore prices for instruments that aren't selected
        if (instrumentId === getState().instrumentId) setState({ price });
      },
    );
    const unsubscribeMessages = shell.messages.subscribe(
      "instrument-selected",
      ({ instrumentId }: { instrumentId: string }) =>
        setState({ instrumentId, price: undefined }),
    );

    return () => {
      unsubscribePrices();
      unsubscribeMessages();
    };
  },
};
