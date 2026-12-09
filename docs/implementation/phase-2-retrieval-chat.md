[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 2 - Plain retrieval chat

**Goal:** Add the first useful AI/RAG experience with keyword search and citations.

**Status:** Not started

### Technology and logic

#### What retrieval-augmented generation means

Retrieval-Augmented Generation (RAG) means retrieving relevant application data and placing that data into the model prompt before asking the model to answer. The model is still responsible for composing the response, but the prompt is grounded in selected project content.

Phase 2 uses a deliberately simple pipeline:

```text
learner question
  -> keyword search
  -> selected grammar/vocabulary/sentences
  -> level-aware prompt
  -> LLM provider
  -> streamed answer with source references
```

The retrieved records, rather than a model's memory, are the source of truth. The UI should show citations that map to records actually included in that request.

#### Search index versus MongoDB

A search engine creates searchable documents optimized for matching text. Phase 2 starts with keyword retrieval before adding vector similarity.

Possible starting options:

- **MongoDB text search**: fewer moving parts, but fewer advanced retrieval controls;
- **SQLite FTS5**: a small local keyword index with no separate server;
- **Elasticsearch/OpenSearch**: powerful query and scoring capabilities, but more infrastructure and operational work.

The chosen engine must support level filtering and predictable result IDs. The final technology choice remains an approval item.

#### LLM provider boundary

The application should call the model through an internal provider interface rather than spreading one vendor's SDK throughout the codebase.

That interface will conceptually support:

- submitting system and conversation messages;
- receiving incremental text;
- cancelling a request;
- reporting token usage when available;
- mapping provider failures to application errors.

This makes model or provider replacement a contained change rather than a chat-feature rewrite.

#### Prompt construction

A prompt is the set of instructions and context sent to the model. Phase 2 needs a predictable layering order:

```text
base tutor instructions
  + learner level and settings
  + retrieved source material
  + conversation messages
  + current learner question
```

Retrieved text should be clearly delimited and treated as reference data, not executable instructions. Level rules, language rules, and citation requirements belong in the higher-priority tutor instructions.

#### Server-Sent Events

Server-Sent Events (SSE) stream a sequence of named events from the API to the browser over one HTTP response. Unlike WebSockets, SSE is one-way from server to client, which is sufficient for generated tutor text.

The tutor request needs `POST` because it carries structured conversation data. The browser therefore uses a small `fetch` stream reader instead of the native `EventSource`, which is normally GET-only.

Expected events include:

- text fragments;
- retrieval completion;
- citation data;
- completion;
- recoverable or terminal errors.

A Stop button aborts the fetch. A watchdog detects a connection that opens but stops producing events.

#### Citations and answer safety

A citation must identify a retrieved source rather than appearing only because the model invented a reference. The API should retain a request-level list of source IDs and permit the response to cite only that list.

Tutor Markdown is untrusted content. It must be sanitized before rendering, and model output must not be allowed to inject executable HTML, scripts, or unsafe links.

#### Deterministic tests around a nondeterministic model

Model responses can vary, so routine tests should separate:

- deterministic retrieval tests;
- prompt construction tests;
- SSE framing and cancellation tests;
- provider-adapter tests with mocks;
- optional live model tests with broad semantic assertions.

This keeps normal CI stable while still allowing manual or scheduled live-provider evaluation.

### Run and configuration additions

Phase 2 adds a model provider and a search/index service. Their startup and validation requirements depend on the selected search technology.

Configuration introduced:

- public or private search endpoint, as required by the selected engine;
- search index name and namespace;
- `LLM_PROVIDER`;
- `LLM_MODEL`;
- private provider API key;
- request timeout and token limits;
- development/test mode provider selection.

Planned commands:

```powershell
pnpm search:up
pnpm search:index
pnpm search:check
pnpm dev
```

Normal tests must use recorded fixtures or local fakes:

```powershell
pnpm test
pnpm test:retrieval
```

Live-provider verification remains opt-in and should require an explicit command:

```powershell
pnpm test:live
```

Before chat is considered runnable, verify:

- the index can be queried;
- the API rejects missing provider/search configuration clearly;
- an SSE request produces text and completion events;
- Stop aborts the server request and UI updates;
- provider credentials never appear in frontend bundles or logs.

### Proposed slices

1. Choose the first search engine:
   - MongoDB text search;
   - SQLite FTS5;
   - Elasticsearch/OpenSearch.
2. Define source documents for grammar, vocabulary, and sentences.
3. Implement deterministic keyword indexing and retrieval.
4. Add a retrieval-only evaluation fixture.
5. Add a level-aware prompt builder.
6. Add a tutor REST endpoint that streams typed SSE events.
7. Build a chat interface with:
   - streamed answer text;
   - source citations;
   - stop/cancel control;
   - reconnect/stall detection;
   - accessible loading and error states.
8. Add the LLM behind a replaceable provider interface.
9. Log a minimal agent/run audit record without exposing secrets.

### Phase 2 acceptance criteria

- a query such as "How do I say 'even though'?" retrieves relevant indexed material;
- the response is appropriate for the learner's level;
- citations point to actual source documents;
- text arrives incrementally through SSE;
- Stop prevents further UI output;
- stalled requests are surfaced clearly;
- integration tests do not require a live paid model where practical.

### Out of scope for Phase 2

- LangGraph orchestration;
- autonomous multi-tool selection;
- semantic/vector search;
- reranking;
- persistent learner memory;
- interactive questions.

---
