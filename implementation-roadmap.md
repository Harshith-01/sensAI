# Nihongo Path - Implementation Roadmap

This document turns [high-level-plan.md](./high-level-plan.md) into an editable, staged implementation plan.

The high-level plan defines the product and target architecture. This roadmap defines the sequence, approval gates, deliverables, and checks used while building it.

## Working agreement

Implementation must be collaborative. The assistant must not silently generate a large implementation and ask for approval afterward.

For every phase:

1. The assistant presents the phase plan and lists any unresolved decisions.
2. You approve, reject, or edit the phase plan.
3. The assistant completes only the approved slice of work.
4. The assistant runs the relevant validation and reports the result.
5. You inspect the implementation and request corrections or approve it.
6. The next phase begins only after explicit approval.

The review loop is complete only when you have seen:

- the files changed;
- the behavior added;
- the checks run;
- any known limitations or follow-up work;
- the decisions needed for the next step.

## Scope rules

- Keep each phase small enough to inspect and test in one review.
- Avoid implementing later phases speculatively.
- Prefer working vertical slices over disconnected infrastructure.
- Preserve the high-level plan unless a documented decision changes it.
- Keep secrets in environment variables and never commit them.
- Check third-party dataset and package licences before importing or redistributing content.
- Record significant architecture, scope, and technology changes in this document.
- Do not silently remove planned functionality; move it to another phase or mark it out of scope.

## Status legend

| Status            | Meaning                                                |
| ----------------- | ------------------------------------------------------ |
| Not started       | No implementation has begun                            |
| Awaiting approval | A plan is ready for your decision                      |
| Approved          | You approved the slice, but work has not started       |
| In progress       | Implementation is underway                             |
| In review         | Implementation and validation are ready for inspection |
| Complete          | You reviewed and accepted the phase                    |
| Blocked           | A required decision or external dependency is missing  |

## Current project state

| Item             | State                                    |
| ---------------- | ---------------------------------------- |
| Product plan     | Drafted in `high-level-plan.md`          |
| Application code | Phase 0 implemented and ready for review |
| Repository       | Initialized with `origin` configured     |
| Project name     | Nihongo Path                             |
| Current phase    | Phase 0 - architecture and bootstrap     |
| Current status   | In review                                |

## Implementation documents

- [Operations and local setup](./docs/implementation/operations.md) - prerequisites, configuration, commands, ports, startup, troubleshooting, and build/test modes.
- [Phase 0 - Architecture and bootstrap](./docs/implementation/phase-0-foundations.md) - project foundation, client/API setup, shared contracts, and first validation.
- [Phase 1 - Core learning foundation](./docs/implementation/phase-1-core-learning.md) - authentication, data import, roadmap, progress, and SRS.
- [Phase 2 - Plain retrieval chat](./docs/implementation/phase-2-retrieval-chat.md) - keyword retrieval, RAG, citations, model adapter, and SSE.
- [Phase 3 - Real tutor agent](./docs/implementation/phase-3-tutor-agent.md) - LangGraph, typed tools, permissions, streaming, and memory.
- [Phase 4 - Retrieval quality and interactivity](./docs/implementation/phase-4-retrieval-quality.md) - embeddings, hybrid search, reranking, structured questions, and level gates.
- [Phase 5 - Product polish](./docs/implementation/phase-5-product-polish.md) - reading helper, analytics, tables, Storybook, motion, and performance.
- [Phase 6 - Advanced features](./docs/implementation/phase-6-advanced-features.md) - speech, pronunciation, mock exams, and production operations.
- [Governance and review](./docs/implementation/governance.md) - cross-cutting requirements, decisions, open questions, and review template.

Each implementation phase has its own technology explanation, planned scope, acceptance criteria, exclusions, and run/configuration implications. Detailed commands and configuration added by a phase must be kept in that phase document until they become stable enough for the operations guide.

## Current approval queue

1. Review the implemented [Phase 0 foundation](./docs/implementation/phase-0-foundations.md) and its
   [review summary](./docs/implementation/phase-0-review.md).
2. Approve, approve with changes, or reject the Phase 0 review.
3. Phase 1 begins only after Phase 0 is explicitly approved.
