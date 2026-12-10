# sensAI

sensAI is a phase-based Japanese learning platform. Phase 0 establishes the tested monorepo,
React client, NestJS API, shared runtime contracts, and local MongoDB workflow without implementing
product learning features.

## Requirements

- Node.js 22 (the repository is pinned to `22.23.2`)
- pnpm 12.28.0
- Docker with Docker Compose

## First-time setup

```powershell
corepack enable
corepack install --global pnpm@12.28.0
pnpm install
Copy-Item apps\api\.env.example apps\api\.env
docker compose up -d
pnpm dev
```

The client runs at <http://localhost:5173>, the API at <http://localhost:3001>, and Swagger at
<http://localhost:3001/docs>. The readiness response is available at
<http://localhost:3001/health>.

Phase 1.1 adds learner registration, sign-in, sign-out, and profile settings. Accounts use
MongoDB-backed opaque sessions; no external authentication provider or extra environment variable is
required for local development.

Phase 1.2 adds a licensed, deterministic 75-item N5 vocabulary seed. Validate it without MongoDB or
import it into the configured database:

```powershell
pnpm data:import:n5:dry-run
pnpm data:import:n5
```

The import is safe to rerun. Source attribution and licence details are documented in
`apps\api\data\NOTICE.md`.

## Development commands

```powershell
pnpm dev
pnpm dev:client
pnpm dev:api
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

`pnpm dev` requires MongoDB and the API environment file. `pnpm dev:client` and `pnpm dev:api` can
be used independently. The client loads and validates `apps\client\public\app-config.json` before
React renders and intentionally has no fallback API URL.

## Repository structure

```text
apps/client          React 19 + Vite frontend
apps/api             NestJS API
packages/contracts   Shared runtime schemas and TypeScript types
docs/implementation  Approved implementation plans and operating guidance
```

## Phase 0 decisions

- pnpm workspaces with exact resolved versions in the lockfile
- Node.js 22
- Docker Compose MongoDB 8
- shadcn/ui-style source components backed by Radix primitives
- A nonfunctional roadmap skeleton as the initial route

See [the implementation roadmap](./implementation-roadmap.md) for approved phase gates.
