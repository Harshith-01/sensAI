[Back to implementation roadmap](../../implementation-roadmap.md)

## Cross-cutting requirements

These requirements apply to all phases.

### Security and privacy

- never log raw secrets, auth tokens, or API keys;
- validate all request and tool input;
- authorize at the API and database query boundaries;
- constrain model-generated content as untrusted input;
- sanitize tutor markdown before display;
- define retention and deletion behavior for learner memory and chat history;
- never use customer or learner text to train external models without an explicit policy and consent.

### Reliability

- set model and external API timeouts;
- add retries only where operations are idempotent;
- make request IDs available from frontend to backend and logs;
- cap stream lifetime and detect stalled streams;
- make content imports rerunnable;
- provide explicit degraded/error states.

### Observability

Track at least:

- request latency;
- model latency and token use;
- retrieval latency and result count;
- tools selected;
- stream errors and cancellations;
- SRS submission failures;
- configuration/version identifiers.

### Testing strategy

| Level | Purpose |
|---|---|
| Unit | Pure calculations, transformations, and validation |
| Component | Accessible UI behavior and state transitions |
| Contract | Shared client/API message shapes |
| API integration | Persistence, authorization, and HTTP behavior |
| Browser smoke | Critical user paths in a running application |
| Evaluation | Retrieval, prompt, and tutor quality |

Live LLM calls should not be required for routine deterministic CI. A small opt-in live-provider suite may run separately.

### Documentation

Maintain:

- this roadmap;
- setup and development instructions;
- architecture decision records for significant choices;
- environment variable reference;
- content/source licence records;
- API documentation;
- release notes for completed phases.

---

## Decision log

Use this section for choices that materially change the implementation.

| Date | Decision | Rationale | Status |
|---|---|---|---|
| 2026-12-08 | Work will proceed phase by phase with review gates | Keeps you in the planning, implementation, and verification loop | Accepted |
| 2026-12-09 | Use Git, Node 22, pnpm 12.28.0, Docker Compose MongoDB, Radix, and a roadmap shell | Matches the local toolchain and Phase 0 approval responses | Accepted |

## Questions and deferred decisions

| Topic | Question or decision | Phase needed | Owner | Status |
|---|---|---|---|---|
| Repository | Initialize Git now? | 0 | You | Accepted |
| MongoDB | Use Docker Compose for local development? | 0 | You | Accepted |
| UI primitives | Radix or Base UI for shadcn/ui? | 0 | You | Accepted |
| Node.js | Select baseline major version | 0 | You | Accepted |
| Authentication | Email/password or OAuth? | 1 | You | Open |
| Search | Which keyword search engine starts Phase 2? | 2 | You | Open |
| LLM | Which provider/model should be used? | 2 | You | Open |
| Data licences | Approve each source before ingestion | 1 | You | Open |

## Phase review template

Copy this section into review notes for each completed slice.

### Scope reviewed

- Planned work:
- Work completed:
- Work intentionally deferred:

### Files and interfaces

- Main files changed:
- Public interfaces changed:
- Data/schema migrations:

### Validation

- Commands run:
- Automated checks:
- Manual checks:
- Result:

### Risks and limitations

- Known limitations:
- Security/licence considerations:
- Follow-up work:

### Approval

- [ ] Approved
- [ ] Approved with requested changes
- [ ] Not approved

### Next phase decision

- [ ] Continue as planned
- [ ] Re-scope the next phase
- [ ] Pause for discussion

