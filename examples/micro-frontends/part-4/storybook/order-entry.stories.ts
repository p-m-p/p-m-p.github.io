// storybook/order-entry.stories.ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import "../order-entry/elements";
import { orderEntry } from "../order-entry/order-entry";
import type { OrderEntryServices, OrderEntryState } from "../order-entry/port";
import { renderMicroFrontend } from "./render";

type StoryInputs = {
  services: OrderEntryServices;
  initialState: Partial<OrderEntryState>;
};

const services: OrderEntryServices = {
  orders: { submitBid: async () => "order-1" },
  prices: {
    subscribe(listener) {
      listener({ instrumentId: "VOD.L", price: 101 });
      return () => {};
    },
  },
};

const meta: Meta<StoryInputs> = {
  title: "Order entry",
  args: { services, initialState: { instrumentId: "VOD.L" } },
  render: (inputs) => renderMicroFrontend(orderEntry, inputs),
};

export default meta;
type Story = StoryObj<StoryInputs>;

export const Default: Story = {};

export const Submitting: Story = {
  args: { initialState: { instrumentId: "VOD.L", isSubmitting: true } },
};

export const RejectedBid: Story = {
  args: {
    services: {
      ...services,
      orders: { submitBid: () => Promise.reject(new Error("422")) },
    },
  },
};

export const TickingPrice: Story = {
  args: {
    services: {
      ...services,
      prices: {
        subscribe(listener) {
          let price = 101;
          const timer = setInterval(() => {
            price += Math.round((Math.random() - 0.5) * 100) / 100;
            listener({ instrumentId: "VOD.L", price });
          }, 500);
          return () => clearInterval(timer);
        },
      },
    },
  },
};
