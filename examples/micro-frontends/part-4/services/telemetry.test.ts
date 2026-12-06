import { api } from "@shell/api";
import {
  AggregationTemporality,
  InMemoryMetricExporter,
} from "@opentelemetry/sdk-metrics";
import { InMemorySpanExporter } from "@opentelemetry/sdk-trace";
import { afterEach, expect, test, vi } from "vitest";
import { createTelemetry } from "./telemetry";

afterEach(() => {
  vi.unstubAllGlobals();
});

function inMemoryTelemetry() {
  const spanExporter = new InMemorySpanExporter();
  const metricExporter = new InMemoryMetricExporter(
    AggregationTemporality.CUMULATIVE,
  );
  return {
    telemetry: createTelemetry({ spanExporter, metricExporter }),
    spanExporter,
    metricExporter,
  };
}

test("exports a span with its attributes, links and error code", async () => {
  const { telemetry, spanExporter } = inMemoryTelemetry();

  const cause = telemetry.startSpan("cause");
  cause.end();
  const span = telemetry.startSpan("effect", {
    attributes: { instrumentId: "VOD.L" },
    links: [cause],
  });
  span.error("QUANTITY_LIMIT_EXCEEDED");
  span.end();
  await telemetry.flush();

  const [exportedCause, exported] = spanExporter.getFinishedSpans();
  expect(exported.name).toBe("effect");
  expect(exported.attributes).toEqual({
    instrumentId: "VOD.L",
    "error.code": "QUANTITY_LIMIT_EXCEEDED",
  });
  expect(exported.status.code).toBe(2);
  expect(exported.links.map(({ context }) => context.spanId)).toEqual([
    exportedCause.spanContext().spanId,
  ]);
});

test("sends traceparent on a request made while a span runs", async () => {
  const { telemetry, spanExporter } = inMemoryTelemetry();
  const fetch = vi.fn(async () => Response.json({}));
  vi.stubGlobal("fetch", fetch);

  const span = telemetry.startSpan("submit");
  await span.run(() => api.post("/orders/bids", {}));
  span.end();
  await telemetry.flush();

  const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  const { traceId } = spanExporter.getFinishedSpans()[0].spanContext();
  expect((init.headers as Record<string, string>).traceparent).toContain(
    traceId,
  );
});

test("counts with attributes", async () => {
  const { telemetry, metricExporter } = inMemoryTelemetry();

  telemetry.count("bids-rejected", { code: "SERVICE_UNAVAILABLE" });
  telemetry.count("bids-rejected", { code: "SERVICE_UNAVAILABLE" });
  await telemetry.flush();

  const [metric] = metricExporter.getMetrics().at(-1)!.scopeMetrics[0].metrics;
  expect(metric.descriptor.name).toBe("bids-rejected");
  expect(metric.dataPoints[0]).toMatchObject({
    attributes: { code: "SERVICE_UNAVAILABLE" },
    value: 2,
  });
});

test("doesn't parent a span to the span that's running", async () => {
  const { telemetry, spanExporter } = inMemoryTelemetry();

  const action = telemetry.startSpan("action");
  action.run(() => telemetry.startSpan("render", { links: [action] }).end());
  action.end();
  await telemetry.flush();

  const [render] = spanExporter.getFinishedSpans();
  expect(render.parentSpanContext).toBeUndefined();
});
