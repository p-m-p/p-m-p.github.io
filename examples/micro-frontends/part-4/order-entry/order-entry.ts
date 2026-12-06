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
  initialState: { instrumentId: "", isSubmitting: false },

  actions: ({ getState, setState, services, shell, span }) => ({
    async submitBid(price, quantity) {
      setState({ isSubmitting: true });
      try {
        const { instrumentId } = getState();
        span.setAttribute("instrumentId", instrumentId);
        await services.orders.submitBid({ instrumentId, price, quantity });
        shell.notifications.success(`Bid submitted at ${price}`);
        shell.telemetry.count("order-entry.bids-submitted");
      } catch (error) {
        const code = error instanceof OrderError ? error.code : "UNKNOWN";
        span.error(code);
        shell.telemetry.count("order-entry.bids-rejected", { code });
        shell.notifications.error("Bid could not be submitted");
      } finally {
        setState({ isSubmitting: false });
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
