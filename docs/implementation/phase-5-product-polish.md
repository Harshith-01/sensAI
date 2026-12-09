[Back to implementation roadmap](../../implementation-roadmap.md)

## Phase 5 - Product polish

**Goal:** Turn the core learning loop into a cohesive daily-use application.

**Status:** Not started

### Technology and logic

#### Reading helper and Japanese tokenization

Kuromoji is a local Japanese morphological tokenizer. It can split text into words and provide grammatical parts and reading forms that support furigana and tap-to-gloss lookup.

A reading-helper request will conceptually:

```text
Japanese input
  -> tokenize
  -> attach readings and base forms
  -> look up supported dictionary entries
  -> render ruby/furigana
  -> allow individual gloss selection
```

The tokenizer dictionary can be large, so it may be loaded dynamically. Japanese text must use `lang="ja"` for appropriate language and accessibility handling. IME composition events must be respected so form submission does not interrupt kana input.

#### Analytics and charts

Recharts provides chart rendering. The application should aggregate progress into stable API contracts before charting rather than asking components to infer business metrics from raw events.

Examples:

- cards due and completed by day;
- accuracy trends by JLPT level;
- review count by item type;
- current streak.

Date calculations should use an explicit timezone policy so midnight and streak behavior do not vary unpredictably between server, browser, and user location.

#### Virtualized and sortable data tables

TanStack Table manages table state and TanStack Virtual renders only the rows near the viewport. Together they keep a list of thousands of words responsive.

Virtualization is useful only for large lists. Small lists should remain simpler and easier for screen readers, keyboard users, and tests.

#### Storybook and the design system

Storybook renders components in isolated states. It is most useful for:

- component variants;
- loading, empty, and error states;
- dark and study themes;
- accessibility inspection;
- mocking realistic API responses.

It is not a substitute for end-to-end product tests.

#### Motion and accessibility

The `motion` package supports transitions, layout changes, gestures, and card flips. `LazyMotion` limits the initial animation bundle.

Motion must:

- respect `prefers-reduced-motion`;
- never be required to understand state;
- avoid hijacking keyboard focus;
- be used for meaningful transitions rather than decoration on every element.

#### Performance budgets

`size-limit` can fail a build when a defined bundle crosses an agreed threshold. `rollup-plugin-visualizer` helps locate heavy modules after the threshold is exceeded.

Budgets should measure important outputs, especially the initial client bundle and route chunks. Dynamic imports are appropriate for expensive but occasional features such as charts, Markdown extensions, and Japanese tokenizer dictionaries.

### Run and configuration additions

Phase 5 adds commands and checks around UI documentation, browser behavior, and bundle size.

Planned commands:

```powershell
pnpm storybook
pnpm test:e2e
pnpm test:a11y
pnpm build:analyze
pnpm size
```

Configuration introduced:

- runtime or bundled path for the Japanese tokenizer dictionary;
- Storybook port/configuration;
- bundle budget thresholds;
- optional chart/theme feature flags;
- browser test base URL.

Large dictionaries and charts should be lazy-loaded. The phase review verifies:

- initial client bundle stays under the approved budget;
- Storybook starts independently;
- tokenization works after lazy loading;
- browser tests cover IME-safe input and Japanese reading markup;
- reduced-motion behavior is testable.

### Candidate work

- reading helper with Japanese tokenization and furigana;
- tap-to-gloss word definitions;
- self-hosted Japanese font;
- progress analytics and study streaks;
- roleplay scenarios;
- placement test;
- virtualized vocabulary table;
- richer keyboard and screen-reader accessibility;
- Storybook component documentation;
- bundle budget and performance regression checks;
- improved error recovery and offline-safe UX.

This phase should be split into separately approved feature slices before implementation.

---
