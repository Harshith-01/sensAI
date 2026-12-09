[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 3 - Real tutor agent

**Goal:** Replace the plain RAG pipeline with a controlled LangGraph tutor that uses typed tools.

**Status:** Not started

### Technology and logic

#### LangChain and LangGraph

LangChain is an ecosystem of utilities for connecting language models to prompts, tools, retrieval, model providers, and external systems. It can reduce repeated integration code, but it should not own the application's business rules.

LangGraph is the orchestration layer selected in the high-level plan. It models an agent as a graph:

- **state** is the shared data for one run;
- **nodes** are processing steps;
- **edges** determine which step runs next;
- **tools** are typed operations the graph may request;
- **interrupts/checkpoints** can pause a run for a human answer.

A simplified tutor graph is:

```text
build context
  -> call/reason with model
  -> [tool requested?]
       yes -> authorize and execute tool -> return result to model
       no  -> produce final response
```

LangGraph is useful because the loop, state transitions, streaming, and resumable interaction are explicit instead of being hidden in one large `while` loop. Domain services such as SRS scheduling remain ordinary application code called by tools.

#### Agent state

Agent state is temporary workflow state for one tutor run or persisted checkpoint. It may include:

- learner identity and level;
- conversation messages;
- selected retrieval context;
- tool results;
- pending question;
- budgets for steps and tokens;
- accumulated citations and events.

Database entities such as the user's review card should not be copied blindly into graph state. State should contain only the data needed to continue safely.

#### Typed tools and tool calling

A tool is a capability exposed to a model with a name, description, input schema, and controlled implementation. Tool calling does not mean the model runs arbitrary code.

Instead:

```text
model requests lookupWord({ term: "..." })
  -> schema validates the request
  -> permission and level checks run
  -> application service performs lookup
  -> structured result returns to the graph
```

The implementation—not the model—controls the database connection, network access, permissions, and result shape.

#### Authorization and capability gating

Each tool has a capability requirement. For example, review-deck writes must require an authenticated user, and level-locked content must not be exposed just because the model requested it.

Useful controls include:

- maximum tool calls per run;
- allowed tool set per route or learner level;
- per-tool input and output limits;
- step timeout;
- no arbitrary URLs or shell operations;
- database operations always scoped to the current user.

#### Persistent memory versus conversation state

Conversation state contains recent messages needed for the active exchange. Persistent learner memory contains carefully selected facts worth retaining across sessions, such as:

- a recurring grammar weakness;
- a preferred explanation language;
- a study goal.

Memory should have a kind, source, timestamp, and ownership. The system needs rules to avoid storing unsupported claims, excessive personal data, or every passing chat sentence.

Learner-visible memory management—at least review and deletion—must be considered before saving sensitive details.

#### Streaming agent progress

The graph can emit application events as it runs. Phase 3 extends the SSE protocol with events such as:

- tool started;
- tool completed;
- tool failed;
- answer text;
- structured question;
- run completed.

The protocol must have stable event names and versioned payloads so a UI update does not depend on parsing unpredictable log text.

#### Failure and budget controls

Agent loops are bounded on purpose. The graph must stop when it exceeds configured limits for:

- model steps;
- tool calls;
- total run duration;
- token budget;
- retries.

A limit should produce a visible, diagnosable result rather than an endless stream, silent truncation, or a success-looking answer.

### Run and configuration additions

Phase 3 keeps the Phase 2 `pnpm dev` workflow but adds agent-specific runtime controls.

Configuration introduced:

- maximum graph/model steps;
- maximum tool calls;
- total agent-run timeout;
- per-model token budget;
- enabled tool names;
- optional graph tracing/export endpoint;
- memory retention rules.

Any optional tracing provider is disabled by default. If enabled, it must be reviewed for learner-data privacy before tracing raw messages.

Planned checks:

```powershell
pnpm test:agent
pnpm test:tools
pnpm test:e2e -- tutor
```

Manual verification for this phase:

1. Ask a request that requires a known tool.
2. Confirm tool-started and tool-finished events appear.
3. Ask a disallowed/level-locked request.
4. Confirm the API denies it before the underlying service runs.
5. Trigger a step/tool budget condition.
6. Confirm the run stops with a visible reason.
7. Save and recall an allowed learner-memory note in a later session.

No agent tool may receive shell access, unrestricted network access, or arbitrary database query strings.

### Proposed slices

1. Define the graph state, reducer behavior, and node boundaries.
2. Add typed request/output schemas using the shared contracts package.
3. Implement permission-checked tools:
   - `getNextLesson`;
   - `searchGrammar`;
   - `lookupWord`;
   - `generateQuiz`;
   - `checkSentence`;
   - `addToReviewDeck`;
   - `recallLearnerMemory`;
   - `saveLearnerMemory`.
4. Stream tool-started and tool-finished events alongside answer events.
5. Cap graph steps, tool loops, token budgets, and model timeout.
6. Store persistent learner memory with clear ownership and deletion rules.
7. Add per-tool permission and level checks.
8. Add tool-focused tests and failure-path tests.

### Phase 3 acceptance criteria

- the tutor chooses an appropriate tool for representative requests;
- invalid tool arguments never reach a database or external operation;
- tool and model events stream in a stable typed order;
- loop and token budgets are enforced;
- saved learner memory is recalled in a later session;
- failures are visible to the client and logged with enough context to debug.

### Out of scope for Phase 3

- hybrid retrieval;
- reranking;
- roleplay;
- speech features.

---
