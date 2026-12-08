// shell-adapter/mount-order-entry.ts
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { messages } from "@shell/messages";
import { notifications } from "@shell/notifications";
import { createMicroFrontend } from "../micro-frontend/create";
// Defines order entry's elements
import "../order-entry/elements";
import { orderEntry } from "../order-entry/order-entry";
import { orderEntryServices } from "../services/order-entry-services";
import { createTelemetry } from "../services/telemetry";

// Sends order entry's telemetry to the collector with the rest of the app's
const telemetry = createTelemetry({
  spanExporter: new OTLPTraceExporter(),
  metricExporter: new OTLPMetricExporter(),
});

export function mountOrderEntry(container: HTMLElement, instrumentId: string) {
  return createMicroFrontend(orderEntry, container, {
    services: orderEntryServices,
    shell: { notifications, messages, telemetry },
    initialState: { instrumentId },
  });
}
