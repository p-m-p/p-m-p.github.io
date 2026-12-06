// harness/main.ts
import "../order-entry/elements";
import { mountOrderEntry } from "./mount-order-entry";
import { metricExporter, publish, spanExporter, telemetry } from "./shell";

export type HarnessSpan = {
  name: string;
  traceId: string;
  spanId: string;
  durationMs: number;
  attributes: Record<string, unknown>;
  errorCode?: string;
  links: string[];
};

export type HarnessCount = {
  name: string;
  attributes: Record<string, unknown>;
  value: number;
};

const harness = {
  // Renders order entry without an instrument, for setup to select one
  mount() {
    mountOrderEntry(document.querySelector("main")!, "");
  },
  publish,

  // The spans order entry has reported, with links as span IDs
  async spans(): Promise<HarnessSpan[]> {
    await telemetry.flush();
    return spanExporter.getFinishedSpans().map((span) => {
      const [seconds, nanoseconds] = span.duration;
      const { traceId, spanId } = span.spanContext();
      return {
        name: span.name,
        traceId,
        spanId,
        durationMs: seconds * 1000 + nanoseconds / 1e6,
        attributes: span.attributes,
        errorCode: span.attributes["error.code"] as string | undefined,
        links: span.links.map(({ context }) => context.spanId),
      };
    });
  },

  // The running total of each count, by its attributes
  async counts(): Promise<HarnessCount[]> {
    await telemetry.flush();
    const latest = metricExporter.getMetrics().at(-1);
    return (latest?.scopeMetrics ?? []).flatMap(({ metrics }) =>
      metrics.flatMap(({ descriptor, dataPoints }) =>
        dataPoints.map(({ attributes, value }) => ({
          name: descriptor.name,
          attributes,
          value: value as number,
        })),
      ),
    );
  },
};

// Lets tests render order entry, drive the fake shell services and read the
// telemetry
// eslint-disable-next-line unicorn/prefer-global-this, unicorn/no-global-object-property-assignment
window.harness = harness;

declare global {
  interface Window {
    harness: typeof harness;
  }
}
