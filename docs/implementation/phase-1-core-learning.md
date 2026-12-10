[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 1 - Core learning foundation

**Goal:** Deliver a real N5 study loop backed by persisted progress and an SRS review queue.

**Status:** Phase 1.2 in review

### Technology and logic

#### Authentication and route guards

Authentication proves who a learner is. Authorization decides what that learner may access. A TanStack Router route guard handles user experience, but the NestJS API remains the real security boundary.

A protected request will follow this flow:

```text
browser session/token
  -> API request
  -> authentication guard identifies user
  -> authorization policy checks access
  -> service performs operation
  -> database query remains scoped to that user
```

Phase 1.1 uses local email/password accounts with MongoDB-backed opaque sessions. Passwords are
stored as salted scrypt hashes. The API stores only a SHA-256 hash of each random session token and
expires sessions after seven days. Browser requests receive the token through an `HttpOnly`,
`SameSite=Lax` cookie; production mode additionally requires `Secure`.

#### MongoDB document models

MongoDB collections will hold entities such as users, learning content, SRS cards, progress, and review history. Content IDs should remain stable across repeated imports, while user-specific state must always be associated with a user ID.

Rules:

- never trust a client-provided user ID for ownership;
- use indexed fields for frequently queried relationships and due times;
- keep source licences and provenance on imported content;
- validate document writes at the application boundary;
- separate immutable learning content from mutable learner progress.

#### React Hook Form and Zod

React Hook Form manages form values, touched state, submission, and field errors. Zod defines and validates the data shape.

The browser will use Zod for immediate user feedback, while the API independently validates the same or an equivalent schema. Client validation improves UX but never replaces server validation.

#### Spaced repetition and SM-2

Spaced repetition schedules a card again based on how well the learner recalled it. SM-2 is an algorithm that updates scheduling variables such as interval and ease factor using the learner's recall score.

Conceptually:

```text
due card
  -> learner reviews it
  -> learner submits recall quality
  -> server runs SM-2
  -> new interval and due date are stored
  -> next due queue is recalculated
```

The authoritative calculation belongs on the API so a modified client cannot manipulate scheduling inconsistently.

#### Import and data-licence logic

An importer translates external datasets into Nihongo Path's internal contracts. A good import is deterministic and idempotent:

- the same source record maps to the same application ID;
- rerunning it does not create duplicates;
- invalid records are reported rather than silently discarded;
- every record retains enough provenance to investigate its origin;
- redistribution is allowed only after its licence is reviewed.

#### URL-driven page state

Roadmap filters, selected levels, and tabs should use typed URL search parameters. This produces shareable links and makes browser navigation predictable.

TanStack Query then fetches the server data represented by those parameters rather than keeping another unrelated filter state in Zustand.

### Run and configuration additions

Phase 1 begins using persistent product data. Before running the learning flow:

1. Start MongoDB using the Phase 0 infrastructure command.
2. Start the API and client.
3. Run the documented authentication setup.
4. Run the approved idempotent content import command.
5. Confirm the health/readiness endpoint reports that required storage is usable.

Configuration introduced:

- authentication provider and session/cookie settings;
- the MongoDB database used for product data;
- local test database selection;
- content import paths or source locations.

Planned commands:

```powershell
pnpm db:up
pnpm data:import:n5
pnpm data:import:n5 -- --dry-run
pnpm test
```

These names are proposals and are finalized during the relevant slice. The import command must support a dry run and must be safe to rerun without duplicating records.

Tests for this phase require isolated test data. They must not use the user's normal development database.

### Proposed slices

#### 1.1 Authentication and learner profile

- [x] choose local email/password authentication;
- [x] implement MongoDB-backed session and user identity boundaries;
- [x] store JLPT target level and daily-goal preferences;
- [x] add a protected profile route;
- [x] test password hashing, contracts, session cookies, authorization, and profile submission.

Implementation interfaces:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/session`
- `GET /learners/me`
- `PATCH /learners/me`

Email verification, password reset, MFA, and OAuth are intentionally deferred.

#### 1.2 Licensed N5 content ingestion

- [x] select a CC BY-SA-licensed N5 vocabulary source;
- [x] document licence and redistribution constraints;
- [x] define a pinned source-to-domain transformation;
- [x] create a 75-item N5 vocabulary seed with stable IDs;
- [x] provide repeatable idempotent import tooling;
- [x] expose authenticated vocabulary reads with source attribution.

The approved source is `stephenmk/yomitan-jlpt-vocab`, commit
`b062d4e38c4bdd0950ae1d4ec55f04b176182e03`, which republishes Waller/Tanos N5-list data. The importer
sorts unique `jmdict_seq` values and selects 75 evenly spaced records. Source fields are preserved, and
the unofficial level basis is stored as `waller-unofficial`.

The seed is kept separate from application code under `apps/api/data` with a dedicated notice. The
API returns attribution metadata with vocabulary results so future content screens can display the
required credits.

Commands:

```powershell
pnpm data:import:n5:dry-run
pnpm data:import:n5
```

#### 1.3 Learning roadmap

- display N5 vocabulary, kanji, and grammar structure;
- track checklist completion;
- keep page state in typed URL parameters;
- enforce basic level-access rules at the API boundary.

#### 1.4 Spaced-repetition engine

- define SRS card and review-event schemas;
- implement and test SM-2 behavior;
- expose due cards and review submission;
- support review feedback without relying on client calculations.

#### 1.5 End-to-end N5 review flow

- show due N5 cards;
- reveal answer and submit recall quality;
- update progress and next review date;
- display basic study completion.

### Phase 1 acceptance criteria

- a user can sign in;
- a user can view N5 roadmap items;
- licensed N5 data can be imported repeatedly without duplicates;
- a user can complete a due review;
- the API persists the resulting SRS schedule;
- refresh and a new session preserve progress;
- tests cover SM-2 edge cases and authorization boundaries.

### Phase 1.1 review status

Validated on 2026-12-10:

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

Known limitation: authentication tests use deterministic API providers and do not yet exercise a live
MongoDB database. The next slice remains blocked on approval of Phase 1.1.

### Phase 1.2 review status

Validated on 2026-12-10:

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm data:import:n5:dry-run`

Known limitation: the live two-run MongoDB count check could not run because Docker Desktop was not
available during validation. Idempotence is implemented with a unique `sourceId` and `updateOne`
upsert, and the importer tests verify all 75 stable records are submitted in deterministic order.

### Out of scope for Phase 1

- tutor chat;
- free-text sentence checking;
- embeddings or retrieval;
- N1-N2 content;
- placement testing, unless approved as a separate slice;
- mock JLPT exams.

---
