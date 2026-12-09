[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 4 - Retrieval quality and interactivity

**Goal:** Improve retrieval quality and add checkpoint-gated learning interactions.

**Status:** Not started

### Technology and logic

#### Embeddings and vector search

An embedding is a numeric representation of text designed to place semantically similar text near each other in vector space. This can find material whose wording differs from the learner's query.

For example, a vector search may relate:

- "despite the rain";
- "even though it rained";
- grammar examples expressing contrast or concession.

Embeddings supplement keyword search; they do not replace exact matching for names, Japanese strings, identifiers, or phrase-specific lookups.

The same embedding model and compatible dimensional settings must be used when indexing and querying documents. Changing the model generally requires re-embedding the index.

#### Hybrid search

Hybrid retrieval combines at least two result lists:

- keyword/BM25 results for lexical overlap;
- vector results for semantic similarity.

Scores from different systems may not be directly comparable. The application can merge by weighted scoring or rank-based fusion, such as Reciprocal Rank Fusion (RRF).

```text
query
  -> keyword search -> ranked list A
  -> vector search  -> ranked list B
  -> hybrid merge
  -> optional reranking
  -> final context
```

Level and content-type filters should be applied consistently; hybrid retrieval should not bypass access controls.

#### Reranking

Reranking takes a small candidate set and orders it again using more query/document-aware judgment. It improves precision but adds latency and possibly external-model cost, so it is applied after the cheaper retrieval stage.

The initial evaluator should compare:

- keyword-only;
- vector-only;
- hybrid;
- hybrid plus reranking.

A quality change should be measured rather than accepted solely because the architecture is more complex.

#### Structured interactive questions

An interactive question is a typed object delivered during a tutor run, not a paragraph that the client must parse. It can include:

- question type;
- prompt;
- answer options;
- submission endpoint or run identifier;
- allowed next actions;
- stable interaction ID.

The graph can pause at the question, persist a checkpoint, receive the learner's answer, and continue. Repeated or stale submissions must be handled idempotently.

#### Level gating and checkpoints

Levels should be enforced as a capability:

```text
requested content
  -> current learner entitlement
  -> checkpoint score
  -> allow or deny
```

Hiding a locked route in the frontend is only a convenience. Every API retrieval, tool call, and content query must independently reject unauthorized access.

#### Feedback and observability

Feedback records whether an answer was useful, plus optional learner comments. Observability records how the run behaved, including retrieval counts, latency, tools, tokens, cancellations, and failures.

These records serve different purposes:

- feedback evaluates user-perceived usefulness;
- traces diagnose individual technical failures;
- aggregate metrics reveal cost, latency, and quality trends.

Logs must avoid raw secrets and unnecessarily sensitive learner text.

### Run and configuration additions

Phase 4 expands indexing from searchable text to text plus embeddings.

Configuration introduced:

- embedding provider and model;
- embedding dimensions;
- vector index name and similarity metric;
- hybrid result weights or rank-fusion settings;
- optional reranker provider/model;
- checkpoint/evaluation fixture path;
- retrieval tracing controls.

Planned commands:

```powershell
pnpm search:embed
pnpm search:index
pnpm eval:retrieval
pnpm eval:tutor
```

Changing the embedding model should create or replace a versioned index and trigger re-embedding. It must not reuse incompatible vectors.

Phase validation compares keyword-only, vector-only, hybrid, and hybrid-plus-reranking results on the approved evaluation set. The document for an accepted retrieval change records:

- index and model versions;
- dataset version;
- latency;
- result quality metrics;
- cost implications.

### Proposed slices

1. Add embeddings for searchable learning content.
2. Add reciprocal-rank or weighted fusion of keyword and vector results.
3. Add and evaluate a reranking stage.
4. Add query, retrieval, and response tracing.
5. Add structured in-chat questions:
   - multiple choice;
   - fill in the blank;
   - sentence ordering.
6. Persist resumable interaction state.
7. Add checkpoint tests and enforce level transitions.
8. Add explanation feedback and agent-run metrics.
9. Expand the evaluation set by JLPT level.

### Phase 4 acceptance criteria

- hybrid retrieval measurably improves the documented baseline;
- level locks are enforced by the API, not only the UI;
- interactive questions can be resumed safely;
- learners cannot submit answers out of sequence;
- feedback persists and can be analyzed;
- prompt/model changes can be compared with the evaluation set.

---
