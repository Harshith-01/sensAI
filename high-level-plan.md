# Nihongo Path - Project Plan

A personal JLPT (N5 to N1) learning app with an AI tutor agent. Goal: learn Japanese and, at the same time, learn how to build production-style AI agent systems (tools, memory, retrieval, streaming).

This plan is self-contained and generic. Hand it to any AI coding assistant as the project brief.

---

## 1. Goals

1. Take a learner from zero to N1 through a structured, level-gated roadmap.
2. Provide an AI tutor that plans, teaches, quizzes, corrects and remembers the learner.
3. Serve as a hands-on way to learn agent architecture concepts: tool calling, memory, hybrid retrieval with reranking, streaming, interactive prompts, guardrails and observability.

## 2. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React 19 + TypeScript on Vite (single-page app) | Full stack in section 2b |
| Backend | NestJS (TypeScript) | REST + Server-Sent Events |
| Primary DB | MongoDB | Users, progress, SRS cards, memory |
| Search | Elasticsearch or OpenSearch (or SQLite FTS5 + a vector table to start simpler) | Keyword + vector hybrid |
| Agent framework | LangGraph (TypeScript) | Graph of nodes, tools, state |
| LLM | Claude API (or any chat model with tool calling) | Plus an embeddings model |
| Japanese NLP | Kuromoji (tokenizer, furigana/readings) | Runs locally |

Free data sources (check each licence before redistributing):
- JMdict / KANJIDIC2 (dictionary and kanji)
- Tatoeba (example sentences with translations)
- Community JLPT vocab/kanji/grammar lists per level (e.g. Tanos lists)

## 2b. Frontend stack (modern React)

Goal: learn a current, widely used React stack. Library names are public open-source projects. Install each at its latest version when you start.

| Area | Choice | Notes |
|---|---|---|
| Build | Vite, as a single-page app (no Next.js) | No SEO or server rendering needed; the NestJS API is the only server. Static files are enough |
| Package manager | pnpm | Strict dependencies, fast installs. Set a minimum release age for new packages |
| Language | TypeScript (strict) | |
| React | React 19, React Compiler (optional, add after the first measured build) | Compiler removes most manual `useMemo` |
| Routing | TanStack Router, file-based, `autoCodeSplitting: true` | Type-safe routes and URL params; every route is lazy-loaded with no extra code; `beforeLoad` is the guard for login and level locks; preload on link hover |
| Server data | TanStack Query + axios (one axios instance behind `lib/http.ts`) | Caching, loading and error states, paging |
| App state | Zustand | Only for small client state: theme, session, UI flags. Server data stays in TanStack Query |
| Components | shadcn/ui (Radix or Base UI, pick at init) copied into your own `design-system/` folder | Code lives in your repo, so you can restyle it fully |
| Styling | Tailwind CSS v4 with design tokens as CSS variables | Colours, radius, spacing and fonts come from variables, so themes (light, dark, "study mode") switch at runtime |
| Animation | `motion` with `LazyMotion`, plus `tw-animate-css` | Simple effects stay in CSS; motion only for exit animations, layout moves, flashcard flips and gestures. Respect `prefers-reduced-motion` |
| Forms | React Hook Form + Zod | Quiz answers, settings, sentence input |
| Tables | shadcn Table + TanStack Table + TanStack Virtual | Vocab lists with thousands of rows |
| Live updates | Small fetch-stream reader in `lib/sse.ts` | Chat answers are a POST stream, so the built-in `EventSource` (GET only) does not fit. Add a stall watchdog and a Stop button |
| Icons | lucide-react | |
| Toasts | sonner | |
| Dates | date-fns | Streaks, due dates |
| Markdown | react-markdown or marked + DOMPurify | Tutor answers; always sanitize model output |
| Charts | Recharts (shadcn Chart) | Progress and accuracy over time |
| Drag and drop | dnd-kit | Sentence-ordering and matching exercises |
| Mocks | MSW | One set of API mocks for tests and Storybook |
| Tests | Vitest + Testing Library, Playwright | Unit, component and end-to-end |
| Docs | Storybook | One place for every component and variant |
| Lint/format | ESLint (flat config) + Prettier | Add import-boundary rules |
| Bundle budget | size-limit + rollup-plugin-visualizer | Fail the build when first-load JS grows too much |

### Layers (each layer only uses the ones below it)
1. **Tokens**: colours, spacing, type, radius, shadow (CSS variables).
2. **Design-system components**: Button, Dialog, DataTable, FormField, Card.
3. **Page templates**: ListPage, DetailPage, FormPage.
4. **Feature modules**: study, review (SRS), tutor chat, roadmap, settings.

### Folder sketch
```
client/
  src/
    main.tsx                 # load config, then render
    app/                     # providers (Query, Router, Theme), router setup
    routes/                  # thin: file-based, each file = one lazy chunk
    modules/
      review/ tutor/ roadmap/ settings/
        api.ts  schemas.ts  components/  index.ts
    design-system/
      tokens/  components/  layout/  patterns/  templates/  index.ts
    lib/
      http.ts  auth.ts  sse.ts  theme.ts  permissions.ts  format/  lazy/
    stores/                  # theme.ts, session.ts
```

### Rules worth practising
- UI is imported only from `@/design-system`; modules never reach into each other except through their `index.ts`.
- The design system makes no API calls.
- State that describes a page (filters, tab, level) lives in typed URL params, so Back works and links are shareable.
- Components take data as props; routes read the URL and pass it down.
- Lazy-load heavy parts with `lazy()` + `Suspense` or a dynamic `import()` (the kuromoji dictionary, charts, markdown extras), not small components.
- No hard-coded colours or arbitrary sizes (`p-[13px]`); lint can block them, so every theme reaches every component.
- Runtime config: fetch a small `app-config.json` before rendering so one build serves every environment.

### Japanese-specific frontend notes
- Furigana: render with the HTML `<ruby>` and `<rt>` elements, with a setting to hide it.
- Fonts: self-host a Japanese font such as Noto Sans JP and load it with `font-display: swap`.
- Input: handle IME composition (`compositionstart` / `compositionend`) so quiz answers are not submitted halfway through typing kana.
- Language: set `lang="ja"` on Japanese text for correct glyphs and screen-reader pronunciation.

## 3. Architecture overview

```
React app  <--REST/SSE-->  NestJS API  --->  Agent (LangGraph)
                                |                 |-- tools --> Mongo (progress, SRS, memory)
                                |                 |-- tools --> Search index (grammar, vocab, sentences)
                                |                 |-- LLM (chat + embeddings)
                                +-> Auth, level gating, feedback, logging
```

### Agent design
- One tutor agent with a tool set and a conversation state.
- Level-aware system prompt (N5 replies: simple Japanese + English; N2+: mostly Japanese).
- Tools (each with a typed schema and a permission/level check):
  - `getNextLesson(level)` - next item from the roadmap
  - `searchGrammar(query, level)` - hybrid search over grammar points
  - `lookupWord(term)` - dictionary lookup with readings
  - `generateQuiz(topic, level, count)` - returns structured questions
  - `checkSentence(text, level)` - correction + explanation
  - `addToReviewDeck(items)` - create SRS cards
  - `recallLearnerMemory()` / `saveLearnerMemory(note)` - weak points, preferences
- Interactive questions: the agent can pause mid-reply and ask the learner a structured question (multiple choice or fill in the blank), then continue based on the answer.
- Streaming: the API streams events (text tokens, tool-started, tool-finished, question-asked) to the UI over SSE.

## 4. Concepts to learn (and where they appear)

| Concept | Where it appears in this app |
|---|---|
| Agent with tool calling (graph) | The tutor agent and its tools |
| Persistent memory | Remembers weak points (e.g. confuses は/が, forgets certain kanji) across sessions |
| Hybrid search + reranking | Grammar/vocab search: keyword (BM25) + embeddings, merged, then reranked |
| RAG with citations | Explanations cite the grammar point and example sentences used |
| Interactive structured questions | Quiz prompts inside the chat |
| SSE streaming with typed events | Token and tool-progress streaming |
| Authorization / capability gating | Level locks: N3 content locked until the N4 checkpoint is passed |
| Prompt layering / middleware | Level-aware system prompt, learner settings injected per request |
| Feedback loop | Thumbs up/down on explanations, stored for later evaluation |
| Observability | Log each agent run: tools called, latency, token usage |
| Evaluation | A small test set of Japanese questions to compare prompt/model changes |

## 5. Data model (MongoDB, sketch)

- `users`: id, email, targetLevel, currentLevel, settings (furigana on/off, romaji on/off, explanation language)
- `vocab`: id, word, reading, meanings, jlptLevel, tags, exampleIds
- `kanji`: id, character, onyomi, kunyomi, meanings, jlptLevel, strokeCount
- `grammar`: id, pattern, meaning, jlptLevel, formation, notes, exampleIds
- `sentences`: id, japanese, english, readings, level, source
- `srsCards`: userId, itemType, itemId, easeFactor, interval, dueAt, lapses
- `progress`: userId, level, completedItems, checkpointScores
- `memory`: userId, kind (weakness | preference | goal), text, embedding, updatedAt
- `chatSessions` / `messages`: userId, role, content, toolCalls, createdAt
- `feedback`: messageId, rating, comment
- `agentRuns`: sessionId, toolsUsed, latencyMs, tokens, model

Search index documents: grammar, vocab and sentences with a text field, a level field and a vector field.

## 6. Feature list

MVP:
- Level roadmap (N5-N1) with vocab, kanji and grammar checklists
- Spaced-repetition review (SM-2) for vocab and kanji
- Placement test to pick the starting level
- Reading helper: paste text, get furigana and tap-to-gloss

AI features:
- Tutor chat with streaming
- Sentence checker with corrections and explanations
- Quiz generation at the learner's level
- Conversation roleplay (restaurant, shopping, interview) at level
- Weak-point memory and personalised review suggestions

Later:
- Mock JLPT exams per level with section score breakdown
- Listening (text-to-speech) and speaking (speech-to-text, pronunciation feedback)
- Progress analytics dashboard

## 7. Build order

**Week 1 - Foundations and SRS**
- Project skeleton (frontend + backend), auth (simple email/password or OAuth)
- Import vocab/kanji/grammar data and tag by JLPT level
- Roadmap UI and SRS review flow (SM-2)
- Done when: you can study N5 vocab with spaced repetition.

**Week 2 - Plain RAG chat**
- Index grammar/vocab/sentences, build keyword search
- Chat endpoint with streaming (SSE), retrieval then answer with citations
- Done when: "how do I say 'even though'?" returns a cited, level-appropriate answer.

**Week 3 - Real agent**
- Move to LangGraph: tools, typed state, tool events streamed to the UI
- Add `checkSentence`, `generateQuiz`, `addToReviewDeck`
- Add persistent memory (save and recall weak points)
- Done when: the tutor picks tools on its own and remembers you next session.

**Week 4 - Retrieval quality and interactivity**
- Add embeddings and hybrid search with reranking
- Interactive in-chat questions (multiple choice, fill in the blank)
- Level gating with checkpoint tests
- Feedback buttons and run logging

**Week 5+ - Polish**
- Mock exams, roleplay modes, analytics, speech features
- Evaluation set to compare prompts/models

## 8. Quality and safety notes

- Keep API keys in environment variables, never in the repo.
- Validate all tool inputs with typed schemas; the model is not trusted input.
- Cap tool-call loops (max steps) and token budgets per request.
- Check licences for every dataset before publishing anything.
- Write a small eval set (30-50 questions with known answers per level) and re-run it after every prompt or model change.

## 9. Ready-to-use prompt for your personal AI assistant

> I am building "Nihongo Path", a JLPT N5-N1 learning app with an AI tutor agent. Stack: React 19 + Vite + TypeScript with TanStack Router/Query, Zustand, shadcn/ui, Tailwind v4 and React Hook Form + Zod (see section 2b), NestJS, MongoDB, a search index with hybrid keyword + vector search, LangGraph for the agent, and an LLM with tool calling. Read the attached plan (nihongo-path-plan.md). 
