import { ArrowRight, Check, Circle } from 'lucide-react';

import { Button } from '../../components/ui/button';
import { useUiStore } from '../../store/ui-store';

const phases = [
  ['01', 'Core learning', 'Roadmap, progress, and spaced repetition'],
  ['02', 'Retrieval chat', 'Grounded answers from approved learning sources'],
  ['03', 'Tutor agent', 'Goal-aware tutoring with typed tools'],
  ['04', 'Retrieval quality', 'Hybrid retrieval and structured practice'],
  ['05', 'Product polish', 'Reading support, analytics, and accessibility'],
  ['06', 'Advanced features', 'Speech, pronunciation, and exam preparation'],
] as const;

export function RoadmapOverview() {
  const { compact, toggleCompact } = useUiStore();

  return (
    <section className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          <span className="inline-flex rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            Foundation ready
          </span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            A focused path from foundations to fluent Japanese.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-400">
            This is the nonfunctional Phase 0 roadmap shell. Product capabilities will be added only
            after their corresponding phase is approved.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href="#roadmap">
                Explore the plan <ArrowRight aria-hidden="true" className="ml-2 size-4" />
              </a>
            </Button>
            <Button type="button" variant="outline" onClick={toggleCompact}>
              {compact ? 'Use spacious cards' : 'Use compact cards'}
            </Button>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm font-medium text-slate-400">Phase 0</p>
          <div className="mt-6 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
              <Check aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="font-semibold">Architecture and bootstrap</p>
              <p className="text-sm text-slate-500">Client, API, contracts, and quality gates</p>
            </div>
          </div>
        </div>
      </div>

      <div id="roadmap" className={compact ? 'grid gap-3' : 'grid gap-4 md:grid-cols-2'}>
        {phases.map(([number, title, description]) => (
          <article
            className="flex gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
            key={number}
          >
            <span className="text-sm font-semibold text-indigo-400">{number}</span>
            <div className="min-w-0">
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-400">{description}</p>
            </div>
            <Circle aria-hidden="true" className="ml-auto size-4 shrink-0 text-slate-700" />
          </article>
        ))}
      </div>
    </section>
  );
}
