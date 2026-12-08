// services/telemetry.ts
import {
  context,
  propagation,
  ROOT_CONTEXT,
  SpanStatusCode,
  trace,
  type Counter,
  type Span as OtelSpan,
} from "@opentelemetry/api";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import {
  MeterProvider,
  PeriodicExportingMetricReader,
  type PushMetricExporter,
} from "@opentelemetry/sdk-metrics";
import {
  SimpleSpanProcessor,
  StackContextManager,
  TracerProvider,
  type SpanExporter,
} from "@opentelemetry/sdk-trace";
import type { Span, Telemetry } from "../micro-frontend/port";

// The telemetry port on OpenTelemetry, for every host that sends telemetry
// somewhere. Hosts choose where with the exporters.
export function createTelemetry({
  spanExporter,
  metricExporter,
}: {
  spanExporter: SpanExporter;
  metricExporter: PushMetricExporter;
}): Telemetry & { flush: () => Promise<void> } {
  // Lets the requests the shell's REST client makes carry a running span's
  // trace context. The span is only active until the callback's first await,
  // so a request has to start before then to carry it.
  context.setGlobalContextManager(new StackContextManager().enable());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());

  const tracerProvider = new TracerProvider({
    spanProcessors: [new SimpleSpanProcessor({ exporter: spanExporter })],
  });
  const meterProvider = new MeterProvider({
    readers: [new PeriodicExportingMetricReader({ exporter: metricExporter })],
  });
  const tracer = tracerProvider.getTracer("micro-frontends");
  const meter = meterProvider.getMeter("micro-frontends");
  const counters = new Map<string, Counter>();
  const otelSpans = new WeakMap<Span, OtelSpan>();
  const link = (span: Span) => ({
    context: otelSpans.get(span)!.spanContext(),
  });

  return {
    startSpan(name, { attributes, links = [] } = {}) {
      // The port relates spans with links, never as parent and child
      const otelSpan = tracer.startSpan(
        name,
        { attributes, links: links.map((span) => link(span)) },
        ROOT_CONTEXT,
      );
      const span: Span = {
        setAttribute: (key, value) => otelSpan.setAttribute(key, value),
        error(code) {
          otelSpan.setStatus({ code: SpanStatusCode.ERROR });
          otelSpan.setAttribute("error.code", code);
        },
        end: () => otelSpan.end(),
        run: (callback) =>
          context.with(trace.setSpan(context.active(), otelSpan), callback),
      };
      otelSpans.set(span, otelSpan);
      return span;
    },
    count(name, attributes) {
      const counter = counters.get(name) ?? meter.createCounter(name);
      counters.set(name, counter);
      counter.add(1, attributes);
    },
    async flush() {
      await Promise.all([
        tracerProvider.forceFlush(),
        meterProvider.forceFlush(),
      ]);
    },
  };
}
