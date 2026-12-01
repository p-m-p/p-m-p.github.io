# Hexagonal architecture for micro-frontends: blog series design

## Intent

A four-part blog series showing how ports and adapters (hexagonal architecture)
let a micro-frontend run unchanged in any host: a production shell, Storybook
and an end-to-end test harness. The series draws on Phil's real design
experience but is written as a general pattern, illustrated with an invented
example.

The core idea every post serves: **a micro-frontend is defined by what it needs,
not where it runs.** Everything outside the micro-frontend is a port: hosting,
backend, platform services, telemetry and tests all become swappable adapters.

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
- Show the full architecture: micro-frontend port, platform services,
  micro-frontend domain data and actions, base micro-frontend, external store,
  and three host adapters.
- Demonstrate the payoff concretely: the same micro-frontend code in three
  hosts, and in Storybook with no GraphQL, shell or network at all.
- Show the test harness as the place everything converges: with telemetry behind
  a port, end-to-end tests assert on traces, render counts, metrics and error
  codes.
- Include an honest account of costs, including the unsolved end-to-end test
  data parity problem and the direction being explored.

## Non-goals

- Not a Module Federation, Apollo GraphQL, Storybook or Playwright tutorial.
  These appear only as adapter implementation details, with links out.
- Not a complete application inside the posts. Code samples are focused excerpts
  from the companion repository.
- Not a Lit tutorial. Code samples are minimal and correct, with no tooling
  configuration or implementation gotchas: the posts are about the architecture.

## Anti-goals (failure even if well written)

- Reads as a case study of a real employer's system, or exposes anything
  identifiable.
- Stays abstract: hexagon diagrams and terminology without code a reader could
  adapt.
- Oversells: presents the pattern as free, or hides the costs.

## The running example (invented)

A fictional **trading workstation**: a shell application hosting dockable
micro-frontends. The example micro-frontend is a **quote micro-frontend** that
displays live prices for a set of instruments and lets the user submit an order.

The **micro-frontend port** describes everything the micro-frontend needs:

- **Micro-frontend domain:** quote data (query and live updates) and actions
  (`submitOrder`, plus one editing action such as updating an order).
- **Platform services:** notifications, user settings, the event bus for
  messages between micro-frontends (for example, selecting an instrument in
  another micro-frontend), theming, including the data grid theme, and telemetry
  (spans, render signals, metrics and error codes).

The micro-frontend's UI and logic consume these only through reactive
controllers and never know which host they run in.

**Adapters** (one per host):

| Host                 | How the port is fulfilled                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production shell     | Micro-frontend loaded with Module Federation. Data and actions via a GraphQL client (Apollo) that the adapter owns; platform services from the shell. |
| Storybook            | In-memory fakes. No GraphQL, shell or network. Any state can be shown, such as rejected orders or stale prices.                                       |
| Test harness, tier 1 | Mocked backend with deterministic data.                                                                                                               |

Tier 2 end-to-end tests run against the deployed production shell.

## Series structure

Each post is roughly 1,500 words, TypeScript code samples, and zero to two
diagrams, matching the existing posts.

### Part 1: Ports and adapters for micro-frontends

- The problem: a micro-frontend coupled to its shell, backend and framework
  can't be developed, tested or reused anywhere else.
- Hexagonal architecture from first principles, explained in front-end terms
  rather than the original server-side framing.
- Defining the quote micro-frontend's port: domain data, actions and platform
  services.
- Why the API client belongs in the adapter, not the micro-frontend.
- **Diagram:** the micro-frontend hexagon with its port and the three adapters
  around it. Reused in Part 3.
- Close with the payoff preview: one micro-frontend, three hosts.
- This post must stand alone as the design reference.

### Part 2: Building the base micro-frontend

- The micro-frontend context: providing the port's implementation to the
  elements with `@lit/context`.
- Reactive controllers as the micro-frontend's only access to the outside world.
- The base micro-frontend: holds the port's abstractions, creates and owns the
  external store, exposes the shared controllers.
- **Extension and factory, as Phil designed it:**
  - The base micro-frontend port is generic. Micro-frontend-specific state and
    actions sit outside the base and are supplied as type parameters.
  - A concrete micro-frontend extends the base interface with its own state and
    actions, for example
    `interface QuoteMicroFrontendPort extends MicroFrontendPort<QuoteState, QuoteActions>`.
  - A factory creates the micro-frontend from the parts an adapter supplies (the
    domain implementations and platform services). The factory builds the
    external store and the context value, so concrete micro-frontends never
    manage the store's lifecycle.
- How the quote micro-frontend adds its own state, actions and controllers on
  top of the generic base.
- Why an external store: sources outside the elements such as event bus messages
  and live prices update state, controllers only request updates when their
  slice changes, and micro-frontend logic is testable without Lit.

### Part 3: One micro-frontend, many hosts

- Walk through each adapter for the same quote micro-frontend: Storybook, the
  tier 1 harness and the production shell.
- The two end-to-end test tiers and what each one proves.
- **The cost: test data parity.** The same specs run in both tiers, so mocked
  and live data must produce the same assertions. Data either comes from shared
  configuration or must be kept in sync by hand, and hand-kept data drifts.
- **Applying the pattern to tests:** a test port as the direction being
  explored.
  - `mount` extends a Playwright test fixture, in a style similar to Storybook's
    Component Story Format. In tier 1 it mounts the micro-frontend in the
    harness. In tier 2 it signs in to the deployed shell and drags the
    micro-frontend into the workspace.
  - Setup functions describe the starting state. Tier 1 seeds the mocks. Tier 2
    reaches the state through the application or its APIs.
  - Assertions are driven by the same configuration the setup used.
  - Presented honestly as work in progress, not a finished solution.
- Reuse the Part 1 diagram, with the test adapters added.
- Close by pointing to Part 4.

### Part 4: Observability in the micro-frontend test harness

- The rule the series builds to: everything outside the micro-frontend is a
  port, including observability. The micro-frontend never imports an
  OpenTelemetry SDK.
- Why telemetry must not be emitted by the harness adapter: tests would assert
  on signals that only exist in the harness. The micro-frontend reports through
  a telemetry port and each host decides where the signals go.
- The telemetry port: spans around actions, render signals, metrics and errors
  with codes. The base micro-frontend's factory wraps every action in a span.
- Two adapters: the OpenTelemetry SDK exporting to a collector in the shell, and
  an in-memory exporter read by a Playwright fixture in the harness.
- Assertions on traces (names, attributes, status, structure), rendering (render
  counts rather than milliseconds, with budgets or baselines where timings
  matter), metrics and error codes from mocked 422 and 503 responses.
- The cost: telemetry names become a contract, test data parity extends to
  telemetry, and performance assertions risk flaky tests.
- Wrap up the whole series.

## Companion repository

A runnable version of the quote micro-frontend, linked from every post. The
posts' code samples are excerpts from it and must match it exactly, so **the
repository is built before the posts are written**. It is a separate project
with its own implementation plan.

Contents:

- The micro-frontend port, base micro-frontend factory, micro-frontend context
  and controllers.

- The quote micro-frontend.
- Adapters: Storybook (in-memory fakes), tier 1 test harness (mocked backend),
  and a small demo shell that loads the micro-frontend with Module Federation.
- A telemetry port with an OpenTelemetry adapter in the demo shell and an
  in-memory adapter in the harness, plus a Playwright fixture that reads it.
- Playwright tests written against the test port (`mount` fixture and setup
  functions), running in tier 1 against the harness and in tier 2 against the
  demo shell.

Constraints:

- The same no-employer rule applies: invented domain, no identifying names, and
  no code copied from Phil's work.
- Fake data only. The demo shell's "backend" can be a small mock GraphQL server
  so the Apollo-based adapter is real.
- Public repository on Phil's GitHub account, matching the blog's tooling (pnpm,
  TypeScript, ESLint, Prettier).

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
- In Storybook the micro-frontend needs no GraphQL or any backend.
- Micro-frontends use both interface extension and a factory: generic base, with
  micro-frontend state and actions as type parameters, and the factory building
  the micro-frontend from adapter-supplied parts.
- A companion repository.

## Claude's calls (open to override)

- The companion repository is built first, and its contents are as listed above.
- The demo shell uses a small mock GraphQL server.

- Working titles, including Part 4's.
- Render counts rather than milliseconds as the main performance assertion.
- The invented trading workstation and quote micro-frontend as the running
  example.
- TypeScript for all code samples.
- One reusable diagram rather than several.
- New `architecture` tag.
- Order editing as the second example action, alongside submitting an order.

## Left to the writer

- Exact headings, prose and code sample boundaries within each post.
- Names of controllers, types and functions in the example code.
- Diagram styling.
