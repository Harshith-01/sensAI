[Back to implementation roadmap](../../implementation-roadmap.md)

## How the project will be run

> **Current status:** Phase 0 is complete. Phase 1.1 (learner authentication and profile) is
> implemented and in review. The commands below are verified on Windows with Node 22.23.2 and pnpm
> 12.28.0.

### Prerequisites

Development will require:

| Tool | Planned purpose | Notes |
|---|---|---|
| Node.js | Runs Vite, NestJS, tests, and workspace tooling | Node 22; pinned in `.node-version` |
| pnpm | Installs packages and runs workspace scripts | 12.28.0; pinned in `package.json` |
| Git | Tracks source changes | Repository initialized with `origin` configured |
| Docker Desktop or a local MongoDB installation | Runs MongoDB for development | Docker Compose is the proposed default |
| A text editor/IDE | Edits the project | VS Code is suitable but not required |

After Phase 0, verify the required tools from PowerShell:

```powershell
node --version
pnpm --version
git --version
docker --version
docker compose version
```

Only the tools actually selected by the Phase 0 decision should be required. If local MongoDB is selected instead of Docker, Docker checks are not needed.

### Planned repository layout

```text
Nihongo Path/
  apps/
    client/                 React + Vite application
    api/                    NestJS application
  packages/
    contracts/              Shared schemas and types
  docker-compose.yml        Local infrastructure, if approved
  package.json              Root workspace commands
  pnpm-workspace.yaml       Workspace package declarations
  pnpm-lock.yaml            Exact resolved dependencies
  .env.example              Documented root environment variables
  README.md                 Short setup and run instructions
  high-level-plan.md        Product and architecture brief
  implementation-roadmap.md This staged execution plan
```

Client code will not import API implementation code, and API code will not import client implementation code. Both may import the shared contracts package.

### Configuration model

There are two categories of configuration.

#### 1. Private API configuration

Private values are read by NestJS from environment variables. They must never be exposed to the browser or committed to Git.

Planned examples by phase:

| Variable | Used from | Secret | Meaning |
|---|---:|---:|---|
| `NODE_ENV` | Phase 0 | No | Runtime mode, such as development or production |
| `API_PORT` | Phase 0 | No | NestJS HTTP port |
| `CLIENT_ORIGIN` | Phase 0 | No | Origin allowed by CORS |
| `MONGODB_URI` | Phase 0/1 | Yes in hosted use | MongoDB connection string |
| `MONGODB_DATABASE` | Phase 0/1 | No | Database name |
| `NODE_ENV=production` | Phase 1 | No | Enables the `Secure` attribute on session cookies |
| `LLM_PROVIDER` | Phase 2 | No | Selected provider adapter |
| `LLM_MODEL` | Phase 2 | No | Selected chat model |
| `LLM_API_KEY` | Phase 2 | Yes | Provider credential |
| `EMBEDDING_MODEL` | Phase 4 | No | Selected embedding model |
| `EMBEDDING_API_KEY` | Phase 4, if external | Yes | Embedding-provider credential |
| `SEARCH_*` | Phase 2/4 | Sometimes | Search endpoint and credentials |

Exact names are finalized by the phase that introduces them. NestJS should validate required variables at startup. Missing or invalid required configuration should stop startup with a clear message rather than failing later on a request.

Private configuration setup:

1. Copy the documented example file for the API.
2. Fill local values.
3. Keep the real file ignored by Git.
4. Never put a private value in Vite variables.
5. Never print secrets in logs.

For local development, copy the example with:

```powershell
Copy-Item apps\api\.env.example apps\api\.env
```

#### 2. Public client configuration

The client may need values such as the public API base URL and feature flags. These values are public because anything sent to a browser can be inspected by its user.

The plan uses:

```text
apps/client/public/app-config.json
```

The client should fetch and validate this file before React renders. That allows the same frontend build to be served in different environments by changing a small runtime file rather than rebuilding for every URL.

Example shape:

```json
{
  "apiBaseUrl": "http://localhost:3001",
  "environment": "development",
  "features": {}
}
```

This file must contain public configuration only. It must not contain:

- model/provider API keys;
- database credentials;
- session-signing secrets;
- private search credentials.

Vite variables beginning with `VITE_` are also bundled into public browser code. If Vite environment variables are used, they remain subject to the same public-only rule.

### First-time setup

The first-run procedure is:

1. Install the pinned Node.js version.
2. Install/enable the pinned pnpm version.
3. Open PowerShell in the project root.
4. Install the workspace:

   ```powershell
   pnpm install
   ```

5. Create local private configuration from the provided examples:

   ```powershell
   Copy-Item apps\api\.env.example apps\api\.env
   ```
6. Start MongoDB:

   ```powershell
   docker compose up -d
   ```

7. Verify that the configuration is valid:

   ```powershell
   pnpm typecheck
   ```

8. Start development:

   ```powershell
   pnpm dev
   ```

`pnpm dev` should start the API and client as concurrent workspace processes. If Docker is not selected, step 6 becomes the documented local MongoDB startup command.

### Daily development commands

These root commands are part of the Phase 0 deliverable:

| Command | Planned effect |
|---|---|
| `pnpm dev` | Start the client, API, and other approved development processes |
| `pnpm dev:client` | Start only Vite and the React client |
| `pnpm dev:api` | Start only NestJS |
| `pnpm lint` | Run all workspace lint rules |
| `pnpm format` | Format project files |
| `pnpm format:check` | Check formatting without changing files |
| `pnpm typecheck` | Run strict TypeScript checks across packages |
| `pnpm test` | Run deterministic unit, component, and API tests |
| `pnpm test:e2e` | Run approved browser and end-to-end tests |
| `pnpm build` | Build every production application |
| `pnpm data:import:n5:dry-run` | Validate the licensed N5 seed without connecting to MongoDB |
| `pnpm data:import:n5` | Idempotently import or update the licensed N5 seed |

Install Chromium once before the first browser smoke test:

```powershell
pnpm --filter @sensai/client exec playwright install chromium
```

The scripts are verified. Root scripts are preferred because they give one documented and repeatable
entry point.

### Planned local ports and URLs

Exact ports can change if conflicts are found, but the planned defaults are:

| Service | Default URL |
|---|---|
| React/Vite client | `http://localhost:5173` |
| NestJS API | `http://localhost:3001` |
| API health endpoint | `http://localhost:3001/health` |
| MongoDB | Local connection only, commonly `localhost:27017` |

The client calls the API through `app-config.json`. The API allows only the configured `CLIENT_ORIGIN` during local development. Ports and origins must be kept in configuration rather than hard-coded repeatedly.

### Learner accounts and sessions

Phase 1.1 introduces these credentialed endpoints:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/auth/register` | Create an email/password learner account and session |
| `POST` | `/auth/login` | Validate credentials and create a session |
| `POST` | `/auth/logout` | Revoke the current session |
| `GET` | `/auth/session` | Restore the current learner session |
| `GET` | `/learners/me` | Read the authenticated learner profile |
| `PATCH` | `/learners/me` | Update display name, target level, and daily goal |

Passwords are stored as salted scrypt hashes. Session tokens are random, opaque values; only their
SHA-256 hash is stored in MongoDB, and sessions expire after seven days. The browser receives the
token in an `HttpOnly`, `SameSite=Lax` cookie. Production mode also marks the cookie `Secure`.

The client sends credentials on API requests and redirects unauthenticated `/profile` navigation to
`/login`. This route guard is a user-experience measure only; the API session guard remains the
security boundary.

Phase 1.1 requires no additional local environment variables. Email verification, password reset,
MFA, and OAuth remain deferred.

### N5 vocabulary import

Phase 1.2 includes a fixed 75-item vocabulary seed under `apps\api\data`. It is derived from a pinned
revision of `stephenmk/yomitan-jlpt-vocab` and is labelled `waller-unofficial`, because no official
JLPT vocabulary list exists in that source. The data is CC BY-SA 4.0 and has separate attribution
requirements in `apps\api\data\NOTICE.md`.

Validate the data without changing a database:

```powershell
pnpm data:import:n5:dry-run
```

Import or update records after MongoDB is running:

```powershell
pnpm data:import:n5
```

The importer uses `sourceId` (`jmdict_seq`) as the stable unique key. Re-running the command updates the
same 75 documents rather than creating another copy. Imported records are available to authenticated
learners through `GET /learning/vocabulary`.

### Startup order and readiness

The normal startup order is:

```text
MongoDB
  -> NestJS API
       -> validates configuration
       -> opens/checks required dependencies
       -> exposes /health
  -> React client
       -> fetches and validates app-config.json
       -> creates providers
       -> renders routes
```

The frontend may render a configuration error if `app-config.json` is missing or invalid. It must not silently fall back to an incorrect API origin.

The API should distinguish:

- **liveness**: the process is running;
- **readiness**: required dependencies are usable.

Phase 0 begins with a basic health endpoint. Later phases expand readiness only for dependencies that are actually required for the requested function.

### Verifying a healthy development environment

After starting the project:

1. Open the Vite URL in a browser.
2. Confirm the route renders.
3. Request the health endpoint:

   ```powershell
   Invoke-RestMethod -Uri http://localhost:3001/health
   ```

4. Run:

   ```powershell
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

These checks verify different concerns and should not replace one another.

### Stopping development

- Stop the pnpm development process with `Ctrl+C`.
- If MongoDB was started through Compose, stop it with:

  ```powershell
  docker compose down
  ```

- Use `docker compose down` without deleting volumes when you want to preserve local data.
- A separate, explicitly documented reset command may be added later for disposable development data. It must not be run by normal startup or test scripts without warning.

### Troubleshooting order

When a local run fails, debug in this order:

1. **Configuration**
   - Is the correct `.env` file present?
   - Does `app-config.json` exist and parse as JSON?
   - Are required values present without placeholder values?
2. **Dependencies**
   - Did `pnpm install` complete?
   - Does the installed Node version match the pinned version?
   - Is the pnpm lockfile present and unchanged when expected?
3. **Infrastructure**
   - Is MongoDB running?
   - Can the API reach the configured MongoDB endpoint?
4. **API**
   - Does the API process start?
   - Does `/health` respond?
   - Is CORS configured for the actual client origin?
5. **Client**
   - Was runtime configuration fetched successfully?
   - Does its API URL match the running API?
   - Are there browser console or network errors?
6. **External services**
   - Is the provider key valid?
   - Is the configured provider/model available?
   - Has the provider quota been exhausted?

Do not fix configuration failure by adding secrets to source code or by disabling CORS and validation broadly.

### Test and build modes

Development, test, and production should be separate modes:

| Mode | Behavior |
|---|---|
| Development | Hot reload, local infrastructure, useful diagnostics |
| Test | Deterministic providers and isolated test data |
| Production | Compiled API, static frontend, strict secrets and runtime checks |

Tests should use deterministic model/retrieval fakes by default. Live-provider checks are opt-in so routine `pnpm test` does not consume paid API quota or require secrets.

### Phase-by-phase run/configuration additions

| Phase | New operational requirement |
|---|---|
| Phase 0 | Node, pnpm, client, API, runtime config, optional Docker/MongoDB, lint/test/build commands |
| Phase 1 | MongoDB product data, authentication environment, import command, test database isolation |
| Phase 2 | LLM provider variables, search engine, SSE stream testing, API quota-safe mocks |
| Phase 3 | LangGraph tracing/budgets, tool permissions, persisted conversation/memory configuration |
| Phase 4 | Embedding provider/model, vector index, reranking configuration, evaluation commands |
| Phase 5 | Optional Japanese tokenizer assets, Storybook, browser/performance checks |
| Phase 6 | Media-provider credentials, audio storage policy, deployment and production operations |

Each phase must update the environment examples and README in the same slice that introduces the new setting or command.
