[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 0 - Architecture and bootstrap

**Goal:** Create a clean, testable foundation without implementing the learning or AI product yet.

**Status:** In review

### Technology and logic

#### pnpm workspaces

pnpm is the package manager and workspace coordinator. A workspace keeps the client, API, and shared package in one repository while still allowing each one to declare its own dependencies.

Why use it:

- installed packages can be linked efficiently between workspace packages;
- dependency resolution is stricter than many traditional flat `node_modules` layouts;
- one root command can lint, test, type-check, or build multiple applications;
- the lockfile records the exact dependency graph.

The intended dependency flow is:

```text
apps/client  --->  packages/contracts
apps/api     --->  packages/contracts
apps/client  -/->  apps/api
apps/api     -/->  apps/client
```

The applications share portable types and schemas, not application internals.

#### React 19 and Vite

React renders the user interface from components and state. Vite provides the development server, production build, and fast TypeScript/React module transformation.

Vite is appropriate because this is a single-page application. The browser loads a static frontend, while NestJS remains the separate API server. No server-side rendering or SEO framework is currently needed.

The initial browser request will conceptually work like this:

```text
load app HTML
  -> load React entry point
  -> fetch public app configuration
  -> install application providers
  -> match a route
  -> render the page
```

#### TypeScript and shared contracts

TypeScript checks code statically, but JavaScript runtime values still need validation. Shared contracts should therefore include or accompany runtime schemas, not only `interface` and `type` declarations.

Examples:

- client runtime configuration is parsed before the app starts;
- API input is validated before controller logic runs;
- API output has one documented shape;
- frontend and backend cannot drift into different health or error payloads without a compiler/test failure.

#### TanStack Router, Query, and Zustand

These libraries solve different kinds of client state:

- **TanStack Router** owns navigation, route matching, URL parameters, lazy route loading, and route guards.
- **TanStack Query** owns data fetched from the API, including caching, retries, stale state, and invalidation.
- **Zustand** owns small amounts of client-only global state, such as theme or temporary UI flags.

Page filters should normally live in URL parameters so Back/Forward works and filtered views can be shared. Server records should remain in TanStack Query. Zustand should not become a second copy of all API data.

#### Tailwind CSS v4 and the design system

Tailwind provides utility classes, while the design system gives those utilities consistent visual and accessibility conventions.

The planned order is:

```text
design tokens
  -> reusable primitives
  -> page patterns/templates
  -> feature components
```

Tokens such as colors, radii, fonts, and spacing should be exposed as CSS variables. A shadcn/ui component is copied into the repository so its source can be changed rather than hidden in a package.

#### shadcn/ui, Radix, and Base UI

shadcn/ui is a component distribution pattern rather than a dependency that renders one fixed design. It supplies copyable component source built around lower-level accessible UI primitives.

- **Radix UI** provides the established primitive behavior for controls such as dialogs, menus, and popovers.
- **Base UI** provides a similar role from a different component library.

Only one should be selected during Phase 0. After selection, the visible components and product behavior should be kept independent of the primitive library where practical.

#### NestJS

NestJS organizes the backend using modules, controllers, services, dependency injection, middleware, guards, and interceptors.

For Phase 0:

- a controller receives an HTTP request;
- NestJS validates and routes it;
- a service performs the operation;
- the controller serializes a documented response;
- errors flow through a consistent error boundary.

Later phases will reuse this structure for authentication guards, database repositories, SSE responses, and tutor-agent orchestration.

#### MongoDB and Docker Compose

MongoDB stores flexible JSON-like documents. It fits the planned user, progress, chat, SRS, and memory records, although schema validation still belongs in application code and, later, database validation rules.

Docker Compose can start MongoDB with a repeatable local command and without requiring every contributor to install it as a system service. The MongoDB choice and its local startup mechanism will be confirmed before Phase 0 implementation.

#### Testing tools

- **Vitest** is the fast unit and component test runner.
- **Testing Library** checks behavior from a user's or component consumer's point of view.
- **Playwright** drives a real browser for smoke and end-to-end flows.
- **API integration tests** verify the actual NestJS HTTP boundary and, later, persistence.

The intent is not to test library behavior. Tests should protect project behavior, especially contracts, edge cases, and important user paths.

#### ESLint, Prettier, and build checks

- ESLint detects correctness and architecture-rule problems.
- Prettier enforces source formatting.
- TypeScript checks static types across package boundaries.
- Production builds verify that dependency graphs and bundlers work.

These checks will be exposed through root pnpm commands so contributors and CI use the same entry points.

### Run and configuration additions

Phase 0 introduces the base development lifecycle:

```powershell
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Configuration introduced:

- private API values in an ignored environment file;
- public client values in `apps/client/public/app-config.json`;
- pinned Node.js and pnpm versions;
- optional Docker Compose MongoDB configuration.

Startup order:

```text
MongoDB (if required)
  -> NestJS API on the configured API port
  -> Vite client on the configured client port
```

Phase review must verify:

- the client and API start independently;
- `pnpm dev` starts the approved combined workflow;
- `GET /health` returns the documented response;
- invalid API configuration stops startup clearly;
- invalid client runtime configuration prevents silent fallback.

See [operations and local setup](./operations.md) for the proposed end-to-end development procedure. That document is updated when Phase 0 commands are finalized and verified.

### Proposed scope

#### 0.1 Confirm project conventions

Choose and document:

- package manager release and package release-age policy;
- pnpm workspace layout;
- Node.js version management;
- module naming and import conventions;
- shadcn/ui base: Radix or Base UI;
- package boundary rules;
- local MongoDB approach: local process or Docker;
- whether Git is initialized now or later.

**Proposed defaults:**

- pnpm workspaces;
- one shared repository root;
- `apps/client`, `apps/api`, and `packages/contracts`;
- strict TypeScript across all packages;
- no Next.js or server-side rendering;
- environment-specific runtime values under `apps/client/public/app-config.json`;
- copy shadcn/ui components into the client design-system folder;
- Docker Compose for MongoDB development, unless local Docker is unavailable.

#### 0.2 Repository bootstrap

Create:

- workspace package manifest;
- pnpm workspace configuration;
- `.gitignore`;
- `.editorconfig`;
- shared TypeScript configuration;
- Node version declaration;
- root scripts for install, development, lint, type-check, test, and build;
- environment variable examples without real secrets;
- basic repository README.

#### 0.3 Frontend bootstrap

Create a React 19 application using:

- Vite;
- TypeScript in strict mode;
- TanStack Router with file-based routes;
- TanStack Query;
- Zustand;
- Tailwind CSS v4;
- shadcn/ui;
- Vitest and Testing Library;
- Playwright;
- ESLint flat configuration;
- Prettier.

Initial frontend result:

- application providers are configured;
- runtime configuration is fetched before rendering;
- a routed home page renders;
- a reusable app shell and a small set of design-system primitives exist;
- a representative component test and end-to-end test pass.

#### 0.4 Backend bootstrap

Create a NestJS application using:

- TypeScript in strict mode;
- REST controllers;
- runtime configuration validation;
- structured logging foundation;
- Swagger/OpenAPI foundation;
- MongoDB connection support;
- Vitest or Jest based on the NestJS starter conventions;
- a `/health` endpoint.

Initial backend result:

- the API starts locally;
- `/health` reports application readiness;
- configuration errors are explicit;
- a controller/service test passes;
- no application secrets are committed.

#### 0.5 Shared contracts

Create a `contracts` package for values shared by client and API:

- health response schema/type;
- application configuration schema/type;
- API error shape;
- initial environment-neutral utilities.

Runtime validation remains part of the contract boundary rather than relying only on compile-time types.

#### 0.6 Quality and validation

Add:

- linting;
- formatting checks;
- TypeScript checks;
- unit/component tests;
- one backend API integration test;
- one browser smoke test;
- production frontend build;
- production backend build.

### Out of scope for Phase 0

- authentication;
- database collections for the product;
- JLPT content imports;
- roadmap content;
- SRS behavior;
- tutor chat;
- LLM or embedding integrations;
- Elasticsearch/OpenSearch;
- LangGraph;
- analytics or dashboards;
- final visual design and branding.

### Proposed deliverables

- bootstrapped pnpm monorepo;
- runnable client application;
- runnable NestJS API;
- shared contracts package;
- MongoDB development service or documented alternative;
- tested health endpoint;
- routed frontend shell;
- lint, type-check, test, and build commands;
- local setup documentation;
- Phase 0 review summary.

### Acceptance criteria

Phase 0 is complete only when:

- `pnpm install` succeeds using the documented Node/pnpm versions;
- `pnpm lint` succeeds;
- `pnpm typecheck` succeeds;
- `pnpm test` succeeds;
- `pnpm build` succeeds;
- the client renders without runtime errors;
- the API starts with valid local configuration;
- `GET /health` returns the documented response;
- invalid required configuration produces a clear startup error;
- focused unit and smoke tests pass;
- the implementation review contains no unresolved blocking issue.

### Phase 0 approval questions

Before implementation, decide:

1. Repository initialization: **accepted; Git is initialized.**
2. Local MongoDB: **accepted; Docker Compose.**
3. shadcn/ui primitive layer: **accepted; Radix.**
4. Initial route: **accepted; nonfunctional roadmap skeleton.**
5. Node.js baseline: **accepted; Node 22.**
6. Initial package versions: **accepted; current stable versions with exact lockfile resolution.**

The assistant should ask these as a structured review if the answers cannot be inferred from the local environment.

### Phase 0 status log

| Date | Status | Notes |
|---|---|---|
| 2026-12-08 | Awaiting approval | Roadmap documented; implementation has not started. |
| 2026-12-09 | In review | Approved decisions implemented and verified. |

---
