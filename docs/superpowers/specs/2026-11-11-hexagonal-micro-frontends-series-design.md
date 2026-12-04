# Hexagonal architecture for micro-frontends: blog series design

## Intent

A four-part blog series showing how ports and adapters (hexagonal architecture)
let a micro-frontend run unchanged in any host: a production shell, Storybook
and an end-to-end test harness. The series draws on Phil's real design
experience but is written as a general pattern, illustrated with an invented
example.

The core idea every post serves: **a micro-frontend is defined by what it needs,
not where it runs.** Everything outside the micro-frontend is a port: hosting,
backend, shell services, telemetry and tests all become swappable adapters.

## Audience

All levels of engineer:

- **Senior engineers and architects** want a design reference they can borrow:
  the port's shape, how adapters divide up, the testing strategy and honest
  trade-offs.
- **Less experienced engineers** need hexagonal architecture explained from
  first principles, through concrete micro-frontend code rather than abstract
  hexagon diagrams.
- **Architecture researchers** want evidence that the pattern holds up under
  real-world constraints.

Each post opens with a short summary a senior reader can skim, then builds up
from fundamentals.

## Hard constraint

**No reference to Phil's employer, company, product, team or role**, current or
past, anywhere in the series: not in the prose, code, diagrams, file names,
social cards or front matter. No "at work we…" or "in my current role" framing.
The pattern is presented on its own merits. Lessons and costs are framed as
consequences of the pattern ("this approach creates a data parity problem"), not
as anecdotes.

## Goals

- Explain ports and adapters for front-end engineers using one running example
  across all four posts.
- Show the full architecture: micro-frontend port, shell services,
  micro-frontend domain data and actions, base micro-frontend, external store,
  and three host adapters.
- Demonstrate the payoff concretely: the same micro-frontend code in three
  hosts, and in Storybook with no API, shell or network at all.
- Show the test harness as the place everything converges: with telemetry behind
  a port, end-to-end tests assert on traces, render counts, metrics and error
  codes.
- Include an honest account of costs, including the unsolved end-to-end test
  data parity problem and the direction being explored.

## Non-goals

- Not a Module Federation, Storybook or Playwright tutorial. These appear only
  as adapter implementation details, with links out.
- Not a complete application inside the posts. Code samples are focused,
  self-contained excerpts.
- Not a Lit tutorial. Code samples are minimal and correct, with no tooling
  configuration or implementation gotchas: the posts are about the architecture.

## Anti-goals (failure even if well written)

- Reads as a case study of a real employer's system, or exposes anything
  identifiable.
- Stays abstract: hexagon diagrams and terminology without code a reader could
  adapt.
- Oversells: presents the pattern as free, or hides the costs.

## The running example (invented)

A fictional **trading workstation**: a shell hosting dockable micro-frontends.
The example micro-frontend is **order entry**: a form for submitting a bid on
the selected instrument, with a live price added in Part 2.

The port has two sides:

- **Driving side (`MicroFrontendPort<TState, TActions>`):** a read-only store
  and actions, used by the elements through controllers. Order entry's state is
  the instrument, the live price and `isSubmitting`, and its action is
  `submitBid`.
- **Driven side:** what the micro-frontend needs from the host.
  - **Services** specific to the micro-frontend, such as order entry's `orders`
    (submit a bid) and `prices` (a stream of price ticks).
  - **Shell services** shared by every micro-frontend: notifications, messages
    between micro-frontends (such as `instrument-selected`), and telemetry from
    Part 4.

Order entry's own behaviour (setting `isSubmitting`, notifying the user, keeping
prices for the selected instrument only) lives in the micro-frontend, not the
adapter, so every host runs the same logic.

**Adapters** (one per host) supply services, shell services and optionally an
initial state:

| Host                 | How the port is fulfilled                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Production shell     | Loaded with Module Federation. Orders and prices services built on the shell's REST API client; the shell's real services. |
| Storybook            | Fake services and shell services. No API, shell or network. Any state can be shown, such as a bid mid-submission.          |
| Test harness, tier 1 | The same REST services pointed at a mocked backend, with fake shell services that tests can drive and inspect.             |

Tier 2 end-to-end tests run against the deployed production shell.

## Series structure

Each post is roughly 1,500 words, TypeScript code samples, and zero to two
diagrams, matching the existing posts.

### Part 1: Ports and adapters for micro-frontends (published)

- The problem: a micro-frontend coupled to its shell can't be developed, tested
  or reused anywhere else.
- Hexagonal architecture explained in front-end terms.
- Order entry's port: a read-only store and actions, provided with
  `@lit/context` and used through a reactive controller.
- A shell adapter that holds the store and the behaviour, and why the API client
  belongs in the adapter.
- **Diagram:** the micro-frontend hexagon with its three adapters.
- Close with one micro-frontend, three hosts.

### Part 2: Building a base micro-frontend with ports and adapters (published)

- The part 1 adapter does too much: order entry's behaviour would be copied into
  every host's adapter.
- A port with two sides: the generic `MicroFrontendPort<TState, TActions>`,
  `ShellServices` and the `Adapter<TState, TServices>` an adapter supplies.
  Order entry fills in the type parameters and adds a live price.
- The definition: element, context, initial state, `actions` and `connect`,
  typed with `MicroFrontendDefinition` and given a `Runtime` (`getState`,
  `setState`, services and shell services). Written once in the micro-frontend
  and testable without Lit.
- The factory: `createMicroFrontend(definition, container, adapter)` builds the
  store, actions and connection, provides the port and appends the element.
  Concrete micro-frontends never manage the store's lifecycle.
- A generic `StoreController` with a selector, which only requests an update
  when its slice changes: a price tick updates `<order-entry-price>` and not
  `<order-entry>`. Covers why an external store.
- The shell adapter again, shrunk to a list of services. Storybook and the
  harness are left to Part 3.
- **Diagram:** the factory building the store and controllers from what an
  adapter supplies.

### Part 3: Developing and testing micro-frontends in isolation

- Storybook: `createMicroFrontend` with fake services and shell services.
  Stories for a bid mid-submission, a rejected bid and a ticking price, with
  order entry's own logic running.
- The test harness: the orders and prices services move out of the shell adapter
  into a module of their own, so the harness can use the same REST services
  against a mocked backend. Fake shell services that tests can drive and
  inspect. No section on the production shell: Part 2 already shows its adapter,
  and Module Federation is a non-goal.
- The two end-to-end test tiers and what each one proves.
- **The cost: test data parity.** Live prices can't be asserted exactly in tier
  2, and a bid rejected for exceeding a quantity limit needs the mock and the
  real environment to agree on the limit. Data either comes from shared
  configuration or is kept in sync by hand, and hand-kept data drifts.
- **Applying the pattern to tests:** a test port as the direction being
  explored.
  - `mount` extends a Playwright test fixture, in a style similar to Storybook's
    Component Story Format. Tier 1 mounts order entry in the harness. Tier 2
    signs in to the deployed shell and drags it into the workspace.
  - Setup functions such as `selectInstrument("BARC.L")` describe the starting
    state. Tier 1 publishes the message through the fake shell services. Tier 2
    selects the instrument in another micro-frontend.
  - Assertions are driven by the same configuration the setup used.
  - Presented honestly as work in progress, not a finished solution.
- **Diagram:** the test port, with one spec fulfilled by a tier 1 harness
  adapter and a tier 2 shell adapter.
- Close by pointing to Part 4.

### Part 4: Asserting on telemetry in micro-frontend tests

- The rule the series builds to: everything outside the micro-frontend is a
  port, including observability. The micro-frontend never imports an
  OpenTelemetry SDK.
- Why telemetry must not be emitted by the harness adapter: tests would assert
  on signals that only exist in the harness. The micro-frontend reports through
  a telemetry port and each host decides where the signals go.
- The telemetry port: `telemetry` added to `ShellServices`. Spans around
  actions, render signals, metrics and errors with codes. `createMicroFrontend`
  wraps every action in a span, and `StoreController` reports each update as a
  render signal.
- Two adapters: the OpenTelemetry SDK exporting to a collector in the shell, and
  an in-memory exporter read by a Playwright fixture in the harness.
- Assertions on traces (names, attributes, status, structure), rendering (render
  counts rather than milliseconds: a price tick updates `<order-entry-price>`
  and not `<order-entry>`), metrics and error codes from mocked 422 and 503
  responses.
- The cost: telemetry names become a contract, test data parity extends to
  telemetry, and performance assertions risk flaky tests.
- Wrap up the whole series.

## Code examples

The code lives in this repository, in the `examples/micro-frontends` workspace
package, with a folder for each part (`part-1`, `part-2` and so on) and a fake
of the shell's packages in `shell`. Each part's code is frozen once that part is
published, so later parts copy and change it rather than editing it.

Posts include the code with the `example` shortcode instead of copying it, so
what's published is what's type-checked and tested. Excerpts use
`// #region <name>` and `// #endregion` comments. Tests run in Chromium with
Vitest browser mode, and CI type-checks and tests the examples on every push.

## Site conventions

- Posts in `/blog/` as Markdown, with `draft: true` until ready to publish.
- Series front matter (from the `feat/post-series` branch, PR not yet opened):

  ```yaml
  series:
    name: Hexagonal architecture for micro-frontends
    part: 1
  ```

- Tags: `web components`, `lit`, `typescript`, plus a new `architecture` tag.
- Diagrams as PNGs in `/img/blog/<slug>/` inside `<figure>` with descriptive alt
  text, following existing posts.
- Social cards generated with `pnpm run generate:social-card <slug>`.
- Prose checked with vale and codespell.

## Decided by Phil

- Web components built with Lit rather than React: `@lit/context` for the port
  and reactive controllers in place of hooks.
- A four-part series rather than one long post, with Part 4 dedicated to the
  test harness and observability.
- Everything outside the micro-frontend is a port, including telemetry.
- Audience across all levels, as described above.
- No reference to his employer or work.
- Test data parity is the cost to cover, with the test port as the direction
  being explored.
- In Storybook the micro-frontend needs no API or any backend.
- The shell's API is REST, not GraphQL.
- Micro-frontends use both interface extension and a factory: generic base, with
  micro-frontend state and actions as type parameters, and the factory building
  the micro-frontend from adapter-supplied parts.
- Code examples in this repository: one package for the series, with a folder
  for each part.

## Claude's calls (open to override)

- Titles that work in search on their own, without naming tools such as Lit,
  Storybook or OpenTelemetry.
- Render counts rather than milliseconds as the main performance assertion.
- The invented trading workstation and order entry micro-frontend as the running
  example.
- TypeScript for all code samples.
- A diagram for each post where it helps, rather than one reused diagram.
- New `architecture` tag.
- A live price as order entry's second slice of state, to show controllers
  selecting state.
- Behaviour in the micro-frontend and services in the adapter, from Part 2 on.

## Left to the writer

- Exact headings, prose and code sample boundaries within each post.
- Names of controllers, types and functions in the example code.
- Diagram styling.
