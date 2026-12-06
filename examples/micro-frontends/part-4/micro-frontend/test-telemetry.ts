// micro-frontend/test-telemetry.ts
import type { Attributes, Span, Telemetry } from "./port";

export type RecordedSpan = {
  name: string;
  attributes: Attributes;
  links: RecordedSpan[];
  errorCode?: string;
  ended: boolean;
};

// Telemetry that records spans and counts for unit tests to inspect
export function recordingTelemetry() {
  const spans: RecordedSpan[] = [];
  const counts: { name: string; attributes?: Attributes }[] = [];
  const recorded = new WeakMap<Span, RecordedSpan>();

  const telemetry: Telemetry = {
    startSpan(name, { attributes = {}, links = [] } = {}) {
      const record: RecordedSpan = {
        name,
        attributes: { ...attributes },
        links: links.map((link) => recorded.get(link)!),
        ended: false,
      };
      spans.push(record);
      const span: Span = {
        setAttribute: (key, value) => {
          record.attributes[key] = value;
        },
        addLink: (link) => {
          record.links.push(recorded.get(link)!);
        },
        error: (code) => {
          record.errorCode = code;
        },
        end: () => {
          record.ended = true;
        },
        run: (callback) => callback(),
      };
      recorded.set(span, record);
      return span;
    },
    count(name, attributes) {
      counts.push({ name, attributes });
    },
  };

  return { ...telemetry, spans, counts };
}
