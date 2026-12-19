# Part 4: Asserting on telemetry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put telemetry behind order entry's port, run it on OpenTelemetry in
the shell and harness, assert traces, budgets, render counts and error codes in
tier 1, and draft part 4 of the series around that code.

**Architecture:** `telemetry` joins `ShellServices`. `createMicroFrontend` wraps
each action in a span, and the store passes the span behind each change to
`StoreController`, which starts a render span linked to it. A host-side module
maps the port onto the OpenTelemetry SDK; the shell gives it OTLP exporters and
the harness in-memory ones that Playwright reads.

**Tech Stack:** TypeScript 7, Lit 3, `@lit/context`, Vitest 5 browser mode,
Playwright 1.65, Storybook 11, OpenTelemetry JS (`@opentelemetry/api` 1.10,
`sdk-trace-web`/`sdk-trace-base` 2.12, `sdk-metrics` 3.1, `exporter-*-otlp-http`
0.302).

**Spec:** `docs/superpowers/specs/2026-12-06-part-4-telemetry-design.md`

## Global Constraints

- Order entry (`part-4/order-entry`, `part-4/micro-frontend`) never imports
  `@opentelemetry/*` or `@shell/*`.
- Parts 1 to 3 are frozen: copy part 3 to `part-4` and change the copy. The one
  shared change is `shell/api.ts`, which must stay backwards compatible.
- Code in posts stays minimal; no OpenTelemetry setup detail in the prose. Name
  traces and linked spans only where they explain a decision.
- No reference to Phil's employer, company, product, team or role.
- Telemetry is asserted in the harness only. Tier 2 exports to the collector.
- Budgets are generous: 500 ms for `order-entry.submitBid`, 50 ms per
  `order-entry.render`.
- Don't run `pnpm run build`; render drafts with
  `npx eleventy --watch --output=<scratchpad>` and kill it after.
- Conventional commits, ending with the session's attribution lines. Commit per
  task; push only when Phil asks.

## Review Focus

- Two bids submitted before the first resolves: each `submitBid` span gets its
  own render links and error code. Pin in Task 2 with a concurrent-actions test.
- A price tick and a bid result batched into one Lit update: one render span
  linked to the bid's span. Pin in Task 2 (two `setState` calls with different
  causes before `updateComplete` give one render span with both links).
- A span left open when an action throws synchronously or rejects: factory ends
  it with an error. Pin in Task 2.
- A render whose slice didn't change: no render span. Pin in Task 2 (setState of
  an unselected property gives no span for that element).
- A non-JSON error body from the backend: `ApiError` still has `status` and no
  `code`, and order entry records `HTTP_<status>`. Pin in Task 1.

---

### Task 1: Copy part 3, the telemetry port and `ApiError`

**Files:**

- Create: `examples/micro-frontends/part-4/**` (copy of `part-3`, then edit)
- Modify: `examples/micro-frontends/part-4/micro-frontend/port.ts`
- Modify: `examples/micro-frontends/part-4/order-entry/port.ts`
- Modify: `examples/micro-frontends/shell/api.ts`
- Test: `examples/micro-frontends/shell/api.test.ts`

**Interfaces:**

- Produces, in `micro-frontend/port.ts`:
  ```ts
  export type Attributes = Record<string, string | number>;
  export interface Span {
    setAttribute(key: string, value: string | number): void;
    addLink(span: Span): void;
    error(code: string): void;
    end(): void;
    // Runs fn with this span active, so a host's requests join its trace
    run<T>(fn: () => T): T;
  }
  export interface Telemetry {
    startSpan(
      name: string,
      options?: { attributes?: Attributes; links?: Span[] },
    ): Span;
    count(name: string, attributes?: Attributes): void;
  }
  // ShellServices gains: telemetry: Telemetry
  // Store gains: subscribe(listener: (cause?: Span) => void)
  // Runtime.setState(changes, cause?: Span)
  // ActionRuntime = Runtime & { span: Span }; definition.actions takes ActionRuntime
  ```
- Produces, in `order-entry/port.ts`:
  `export class OrderError extends Error { constructor(readonly code: string) }`
- Produces, in `shell/api.ts`:
  `export class ApiError extends Error { constructor(readonly status: number, readonly code?: string) }`;
  `api.post` throws it with `code` from a JSON body's `code`, if any.

- [ ] **Step 1:** `cp -R part-3 part-4`, fix the `// part-3/...` path comments
      if any, and confirm `pnpm --filter @examples/micro-frontends typecheck`
      passes.
- [ ] **Step 2: Write the failing test** `shell/api.test.ts`, stubbing `fetch`:
  - `throws an ApiError with the status and error code` — 422 with
    `{ code: "QUANTITY_LIMIT_EXCEEDED" }` → `status: 422`,
    `code: "QUANTITY_LIMIT_EXCEEDED"`.
  - `throws an ApiError without a code for a body that isn't JSON` — 503 with
    `"Service Unavailable"` → `status: 503`, `code: undefined`.
- [ ] **Step 3:** Run
      `pnpm --filter @examples/micro-frontends exec vitest run shell`; expect
      FAIL.
- [ ] **Step 4:** Add `ApiError` to `shell/api.ts`; keep the message
      `POST ${url} responded with ${status}`.
- [ ] **Step 5:** Run the step 3 command and the whole `vitest run`; expect PASS
      (parts 1 to 3 unaffected).
- [ ] **Step 6:** Add the port types above to `part-4`. Typecheck fails where
      `ShellServices` lacks `telemetry`; that's fixed in Tasks 2 to 4, so commit
      with Task 2 rather than alone.

### Task 2: Spans in the factory, store and `StoreController`

**Files:**

- Modify: `part-4/micro-frontend/create-store.ts`, `create.ts`,
  `store-controller.ts`
- Create: `part-4/micro-frontend/test-telemetry.ts` (a recording `Telemetry` for
  unit tests)
- Test: `part-4/micro-frontend/telemetry.test.ts`

**Interfaces:**

- Consumes: Task 1's `Span`, `Telemetry`, `ActionRuntime`.
- Produces:
  `recordingTelemetry(): Telemetry & { spans: RecordedSpan[]; counts: { name: string; attributes?: Attributes }[] }`
  where
  `RecordedSpan = { name; attributes; links: RecordedSpan[]; errorCode?; ended: boolean }`.
- Span names: `${definition.tagName}.${actionName}` and
  `${definition.tagName}.render` with attribute `element: <host tag name>`.

- [ ] **Step 1: Write the failing tests** with a tiny definition (two elements
      selecting different slices) and `recordingTelemetry()`:
  - `wraps each action in a span that ends when it resolves`
  - `ends an action's span with an error when it rejects`
    (`errorCode: "UNKNOWN"`)
  - `gives concurrent actions their own spans` (two calls, two spans, each
    render linked to the right one)
  - `starts a render span linked to the action that changed the state`, ended
    after `updateComplete`
  - `links one render span to every change batched into an update`
  - `doesn't start a render span when the element's slice is unchanged`
  - `starts a render span with no links for a change from connect`
- [ ] **Step 2:** Run `vitest run part-4/micro-frontend`; expect FAIL.
- [ ] **Step 3:** Implement:
  - `createStore.setState(changes, cause?)` calls listeners with `cause`.
  - `createMicroFrontend` calls `definition.actions` once to get the action
    names, then for each call starts the span, builds a fresh `ActionRuntime`
    whose `setState` passes that span as the cause, and runs the named action
    from `definition.actions(actionRuntime)` inside `span.run`. Await a returned
    promise; on rejection call `span.error("UNKNOWN")` unless already errored;
    always `end()`.
  - `StoreController`: on a slice change, start a render span (links from the
    cause) if none is pending, else `addLink(cause)`; end it on
    `host.updateComplete`. Reads telemetry from the port: add
    `telemetry: Telemetry` to `MicroFrontendPort`, supplied by the factory.
- [ ] **Step 4:** Run the step 2 command; expect PASS.
- [ ] **Step 5:** Commit `feat: put telemetry behind the micro-frontend port`.

### Task 3: Order entry's error codes and counts

**Files:**

- Modify: `part-4/order-entry/order-entry.ts`,
  `part-4/services/order-entry-services.ts`
- Test: `part-4/order-entry/order-entry.test.ts` (copy part 2's test style; stub
  `api.post`)

**Interfaces:**

- Consumes: `OrderError`, `ApiError`, `ActionRuntime.span`.
- Counts: `order-entry.bids-submitted`; `order-entry.bids-rejected` with
  `{ code }`.

- [ ] **Step 1: Write the failing tests:**
  - `records the error code when a bid is rejected` — `api.post` rejects with
    `new ApiError(422, "QUANTITY_LIMIT_EXCEEDED")` → span `errorCode`
    `QUANTITY_LIMIT_EXCEEDED`, count `bids-rejected` with that code, error
    notification `Bid could not be submitted`.
  - `records HTTP_503 when the error has no code` — `new ApiError(503)`.
  - `counts a submitted bid`.
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Services map `ApiError` to
      `new OrderError(code ?? \`HTTP_${status}\`)`. `submitBid`uses`catch
      (error)`, `span.error(code)`with`UNKNOWN`for anything that isn't an`OrderError`, and `shell.telemetry.count`.
- [ ] **Step 4:** Run; expect PASS.
- [ ] **Step 5:** Commit `feat: record order entry's error codes`.

### Task 4: The OpenTelemetry module and the three adapters

**Files:**

- Create: `part-4/services/telemetry.ts`
- Modify: `part-4/shell-adapter/mount-order-entry.ts`,
  `part-4/harness/shell.ts`, `part-4/harness/main.ts`,
  `part-4/storybook/render.ts`
- Modify: `shell/api.ts` (inject trace context into request headers)
- Modify: `examples/micro-frontends/package.json`, `pnpm-workspace.yaml` if the
  release-age rule blocks the packages
- Test: `part-4/services/telemetry.test.ts`

**Interfaces:**

- Produces:
  `createTelemetry({ spanExporter: SpanExporter; metricExporter: PushMetricExporter }): Telemetry & { flush(): Promise<void> }`.
- Harness page: `harness.spans(): Promise<HarnessSpan[]>` and
  `harness.counts(): Promise<{ name: string; attributes: Attributes; value: number }[]>`,
  where
  `HarnessSpan = { name; traceId; spanId; durationMs; attributes; errorCode?; links: string[] /* span IDs */ }`.

- [ ] **Step 1: Write the failing tests** against in-memory exporters:
  - `exports a span with its attributes, links and error code`
  - `sends traceparent on a request made while a span runs` (spy on `fetch`,
    call `api.post` inside `span.run`, header matches the span's trace ID)
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Implement `createTelemetry` with `WebTracerProvider` and a
      `MeterProvider`; `run` uses `context.with(trace.setSpan(...))`;
      `error(code)` sets status `ERROR` and attribute `error.code`. `api.post`
      calls `propagation.inject(context.active(), headers)` (the shell is host
      code). Register the W3C propagator in `createTelemetry`. Requests made
      after an `await` inside an action aren't covered without a zone context
      manager; leave that out, since `submitBid` calls `fetch` before its first
      `await`.
- [ ] **Step 4:** Run; expect PASS.
- [ ] **Step 5:** Wire the adapters: the shell adapter uses OTLP exporters; the
      harness uses in-memory exporters and exposes `spans()` and `counts()`
      (flush first); Storybook's `shell.telemetry` logs `startSpan`/`count` with
      `action()` and returns a span whose `run` just calls `fn`.
- [ ] **Step 6:** `pnpm test` in the package (typecheck, Vitest, existing part 3
      and copied part 4 e2e) passes.
- [ ] **Step 7:** Commit `feat: run order entry's telemetry on OpenTelemetry`.

### Task 5: Telemetry specs in the harness

**Files:**

- Modify: `examples/micro-frontends/playwright.config.ts`
- Modify: `part-4/e2e/mock-data.ts`, `part-4/e2e/mock-backend.ts`
- Create: `part-4/e2e/telemetry-fixtures.ts`, `part-4/e2e/budgets.ts`
- Create: `part-4/e2e/order-entry.telemetry.e2e.ts`

**Interfaces:**

- Consumes: `harness.spans()`, `harness.counts()`, part 4's `test`, `driver`,
  `setup`.
- Produces: `test` extended with
  `telemetry: { spans(): Promise<HarnessSpan[]>; counts(): Promise<...> }`;
  `budgets = { "order-entry.submitBid": 500, "order-entry.render": 50 }`.
- Mock data gains
  `{ instrumentId: "GLEN.L", price: 420, maxQuantity: 800, unavailable: true }`;
  the mocked backend answers its bids with 503 `{ code: "SERVICE_UNAVAILABLE" }`
  and records each request's `traceparent` for the trace spec.
- Setup gains `instrumentSelected({ unavailable?: boolean })` in the harness
  tier only; the telemetry specs are harness-only, so the shell tier's `Tier`
  needn't change. If the type forces it, make the option optional in `Tier`.

- [ ] **Step 1:** Playwright config: projects `part-3 harness` (testDir
      `part-3/e2e`, port 5174) and `part-4 harness` (testDir `part-4/e2e`, port
      5175), two `webServer` entries, and the `shell` project on `part-4/e2e`
      with `testIgnore: "**/*.telemetry.e2e.ts"`. Run `playwright test`; part 3
      and copied part 4 specs pass.
- [ ] **Step 2: Write the specs** (`test.beforeEach` mounts, as in part 3):
  - `traces a bid from the action to the request` — one `order-entry.submitBid`
    span with `instrumentId` from setup, no error; a render span with
    `element: "order-entry"` linking to it; the mocked request's `traceparent`
    carries the span's trace ID.
  - `submits a bid within budget` — every `submitBid` and `render` span is
    within `budgets`.
  - `renders a price tick in the price element only` — after a tick, render
    spans for `order-entry-price` and none for `order-entry` since mount.
  - `records the error code for a bid over the limit` —
    `QUANTITY_LIMIT_EXCEEDED` on the span, `bids-rejected` count with the code,
    the notification.
  - `records the error code when the orders service is unavailable` — same with
    `SERVICE_UNAVAILABLE`.
- [ ] **Step 3:** Run `playwright test --project "part-4 harness"`; expect PASS.
      Then break a budget (add a 600 ms delay in the mocked bid route) and
      confirm the budget spec fails; revert.
- [ ] **Step 4:** Lint (`pnpm run lint`) and format (`pnpm run format`); fix.
- [ ] **Step 5:** Commit `test: assert order entry's telemetry in the harness`.

### Task 6: Diagram and draft

**Files:**

- Create: `docs/diagrams/telemetry-port.excalidraw`,
  `img/blog/asserting-on-telemetry-in-micro-frontend-tests/telemetry-port.png`
- Modify: `blog/asserting-on-telemetry-in-micro-frontend-tests.md`

- [ ] **Step 1:** Diagram: order entry with the telemetry port; three adapters
      (shell → collector, harness → in-memory → Playwright specs, Storybook →
      actions panel). Export with the scratchpad `export2.cjs` approach used for
      part 3.
- [ ] **Step 2:** Draft the post over the skeleton's sections, with "Catching
      rendering regressions" renamed "Catching performance regressions". Show
      code with `{% example %}`/`{% exampleDiff %}`: the port region, the
      factory and `StoreController` diffs from part 3, order entry's `submitBid`
      diff, the harness adapter's telemetry, the telemetry specs. Keep
      `services/telemetry.ts` out or to a sentence. Tier 2 story in the adapters
      section: collector, full traces, slow rendering under load. Cost section:
      names as a contract, timings only in tier 1 against a mock, budgets guard
      regressions not real-world speed. Rewrite the "test data parity" line in
      terms of part 3's setup functions. Wrap up the series. Keep `draft: true`.
- [ ] **Step 3:** `vale --no-global --minAlertLevel=error blog`, codespell, and
      a scratch render with `eleventy --watch --output=<scratchpad>`; check the
      examples render, then kill the process.
- [ ] **Step 4:** Commit `docs: draft part 4`.
