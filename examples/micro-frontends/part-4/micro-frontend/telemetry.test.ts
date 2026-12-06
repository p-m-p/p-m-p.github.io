import { createContext } from "@lit/context";
import { LitElement, html } from "lit";
import { afterEach, expect, test } from "vitest";
import { createMicroFrontend } from "./create";
import type { MicroFrontendDefinition, MicroFrontendPort } from "./port";
import { StoreController } from "./store-controller";
import { recordingTelemetry } from "./test-telemetry";

type State = { a: number; b: number };
type Actions = {
  setA: (value: number) => void;
  setAAfter: (value: number, ready: Promise<void>) => Promise<void>;
  fail: () => Promise<void>;
};

const context = createContext<MicroFrontendPort<State, Actions>>(
  Symbol("test"),
);

// Runs whenever <test-a> renders
let onRenderA: (() => void) | undefined;

class TestA extends LitElement {
  store = new StoreController(this, context, ({ a }) => ({ a }));
  render() {
    onRenderA?.();
    return html`${this.store.state.a}`;
  }
}
class TestB extends LitElement {
  store = new StoreController(this, context, ({ b }) => ({ b }));
  render() {
    return html`${this.store.state.b}`;
  }
}
class TestRoot extends LitElement {
  render() {
    return html`<test-a></test-a><test-b></test-b>`;
  }
}
customElements.define("test-a", TestA);
customElements.define("test-b", TestB);
customElements.define("test-root", TestRoot);

// Changes the state from outside an action, as a price tick does
let setFromOutside: (changes: Partial<State>) => void;

const definition: MicroFrontendDefinition<State, Actions, object> = {
  tagName: "test-root",
  context,
  initialState: { a: 0, b: 0 },
  actions: ({ setState }) => ({
    setA: (a) => setState({ a }),
    async setAAfter(a, ready) {
      await ready;
      setState({ a });
    },
    async fail() {
      throw new Error("failed");
    },
  }),
  connect: ({ setState }) => {
    setFromOutside = setState;
    return () => {};
  },
};

let unmount: (() => void) | undefined;

afterEach(() => {
  unmount?.();
  onRenderA = undefined;
});

async function render() {
  const telemetry = recordingTelemetry();
  const container = document.createElement("div");
  document.body.append(container);
  unmount = createMicroFrontend(definition, container, {
    services: {},
    shell: {
      notifications: { success: () => {}, error: () => {} },
      messages: { subscribe: () => () => {} },
      telemetry,
    },
  });
  const root = container.querySelector<TestRoot>("test-root")!;
  await root.updateComplete;
  const a = root.shadowRoot!.querySelector<TestA>("test-a")!;
  const b = root.shadowRoot!.querySelector<TestB>("test-b")!;
  await Promise.all([a.updateComplete, b.updateComplete]);
  return { telemetry, actions: a.store.actions, a, b };
}

const renderSpans = <T extends { name: string }>(spans: T[]) =>
  spans.filter(({ name }) => name.endsWith(".render"));

test("wraps each action in a span that ends when it resolves", async () => {
  const { telemetry, actions } = await render();
  let resolve!: () => void;
  const pending = actions.setAAfter(1, new Promise((r) => (resolve = r)));

  const [span] = telemetry.spans;
  expect(span).toMatchObject({ name: "test-root.setAAfter", ended: false });
  resolve();
  await pending;
  expect(span.ended).toBe(true);
  expect(span.errorCode).toBeUndefined();
});

test("ends an action's span with an error when it rejects", async () => {
  const { telemetry, actions } = await render();

  await expect(actions.fail()).rejects.toThrow();

  expect(telemetry.spans[0]).toMatchObject({
    name: "test-root.fail",
    errorCode: "UNKNOWN",
    ended: true,
  });
});

test("starts a render span linked to the action that changed the state", async () => {
  const { telemetry, actions, a } = await render();

  actions.setA(1);
  const [action] = telemetry.spans;
  const [render_] = renderSpans(telemetry.spans);
  expect(render_).toMatchObject({ name: "test-a.render", ended: false });
  expect(render_.links).toEqual([action]);
  await a.updateComplete;
  await expect.poll(() => render_.ended).toBe(true);
});

test("gives concurrent actions their own spans", async () => {
  const { telemetry, actions, a } = await render();
  let resolveFirst!: () => void;
  let resolveSecond!: () => void;
  const first = actions.setAAfter(1, new Promise((r) => (resolveFirst = r)));
  const second = actions.setAAfter(2, new Promise((r) => (resolveSecond = r)));
  const [firstSpan, secondSpan] = telemetry.spans;

  resolveSecond();
  await second;
  await a.updateComplete;
  resolveFirst();
  await first;
  await a.updateComplete;

  const [secondRender, firstRender] = renderSpans(telemetry.spans);
  expect(secondRender.links).toEqual([secondSpan]);
  expect(firstRender.links).toEqual([firstSpan]);
});

test("links one render span to every change batched into an update", async () => {
  const { telemetry, actions, a } = await render();

  actions.setA(1);
  actions.setA(2);
  await a.updateComplete;

  const actionSpans = telemetry.spans.filter(
    ({ name }) => name === "test-root.setA",
  );
  const renders = renderSpans(telemetry.spans);
  expect(renders).toHaveLength(1);
  expect(renders[0].links).toEqual(actionSpans);
});

test("doesn't start a render span when the element's slice is unchanged", async () => {
  const { telemetry, actions, a } = await render();

  actions.setA(1);
  await a.updateComplete;

  expect(renderSpans(telemetry.spans).map(({ name }) => name)).toEqual([
    "test-a.render",
  ]);
});

test("starts a render span with no links for a change from connect", async () => {
  const { telemetry, b } = await render();

  setFromOutside({ b: 1 });
  await b.updateComplete;

  const [render_] = renderSpans(telemetry.spans);
  expect(render_).toMatchObject({ name: "test-b.render", links: [] });
});

test("keeps a render span open until the element has rendered", async () => {
  const { telemetry, actions, a } = await render();
  let openWhileRendering: boolean | undefined;
  onRenderA = () => {
    openWhileRendering = !renderSpans(telemetry.spans).at(-1)?.ended;
  };

  actions.setA(1);
  await a.updateComplete;

  expect(openWhileRendering).toBe(true);
  expect(renderSpans(telemetry.spans).at(-1)?.ended).toBe(true);
});
