'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { EvalDifficulty, EvalModuleData } from '@/data/ai-evals-types';

const STORAGE_COMPLETED_KEY = 'ai-evals-completed-modules-v1';
const VIDEO_URL = 'https://www.youtube.com/watch?v=yeigEJPhag0';
const REPO_URL = 'https://github.com/MarinaWyss/evaluating-ai-systems';

const DIFFICULTY_BADGE: Record<EvalDifficulty, string> = {
  Beginner: 'bg-success-soft text-success',
  Intermediate: 'bg-accent-soft text-accent',
  Advanced: 'bg-warn-soft text-warn',
};

interface EvalHubViewProps {
  modules: EvalModuleData[];
}

export function EvalHubView({ modules }: EvalHubViewProps) {
  const [completed, setCompleted] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompleted(parsed.filter((n): n is number => typeof n === 'number'));
        }
      }
    } catch {
      // Ignore storage errors in restricted contexts
    } finally {
      setHydrated(true);
    }
  }, []);

  const toggleComplete = (moduleNumber: number) => {
    setCompleted((prev) => {
      const next = prev.includes(moduleNumber)
        ? prev.filter((n) => n !== moduleNumber)
        : [...prev, moduleNumber].sort((a, b) => a - b);
      try {
        localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const progressPct =
    modules.length > 0 ? Math.round((completed.length / modules.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-ink">
          Hub
        </Link>
        <span>/</span>
        <span className="font-medium text-ink">AI Evals</span>
      </nav>

      {/* Hero Banner */}
      <section className="rounded-3xl border border-border bg-surface p-6 shadow-md sm:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
            7-Module Hands-On Course
          </span>
          <span className="inline-flex items-center rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-medium text-ink-secondary">
            Beefcake Fitness Support Bot Case Study
          </span>
          <span className="inline-flex items-center rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
            Includes Arize Phoenix Labs
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          AI Evaluations: From Error Analysis to Production
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          An interactive engineering workbook grounded in the Beefcake Fitness support bot—covering
          error analysis, rubrics, Cohen&rsquo;s kappa, component-level metrics, aligned LLM judges,
          multi-agent tracing in <strong className="text-ink">Arize Phoenix</strong>, CI release gates,
          and iterative system improvements.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/ai/evals/module-1/"
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 dark:text-slate-950"
          >
            <span>{completed.length > 0 ? 'Continue Learning' : 'Start Module 1'}</span>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
          <a
            href={VIDEO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm font-medium text-ink transition hover:border-border-strong"
          >
            <svg className="h-4 w-4 text-red-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
            </svg>
            <span>Watch Source Video</span>
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm font-medium text-ink transition hover:border-border-strong"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
            </svg>
            <span>Companion Repo</span>
          </a>
        </div>

        {/* Overall progress bar */}
        <div className="mt-7 rounded-2xl border border-border bg-surface-subtle p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-ink">
              Course Progress{' '}
              <span className="font-normal text-muted">(saved locally in your browser)</span>
            </span>
            <span className="font-mono text-accent">
              {hydrated ? `${completed.length} / ${modules.length} modules (${progressPct}%)` : 'Loading...'}
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${hydrated ? progressPct : 0}%` }}
            />
          </div>
        </div>
      </section>

      {/* Arize Phoenix Highlight Note */}
      <section className="mt-6 rounded-2xl border border-border bg-surface-subtle/80 p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">
              Hands-on with Arize Phoenix Across Every Module
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Every module includes a dedicated Phoenix lab showing how to trace prompts and spans,
              annotate error codes, run eval templates, compare experiments, and monitor production
              regressions locally via OpenTelemetry.
            </p>
          </div>
          <span className="shrink-0 self-start rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs text-accent sm:self-center">
            phoenix.launch_app()
          </span>
        </div>
      </section>

      {/* 7-Module Roadmap Cards */}
      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Course Roadmap
            </h2>
            <p className="mt-1 text-sm text-muted">
              Work sequentially from Module 1 to 7, or jump straight to the evaluation stage you need.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {modules.map((mod) => {
            const isDone = hydrated && completed.includes(mod.moduleNumber);
            const href = `/ai/evals/module-${mod.moduleNumber}/`;

            return (
              <article
                key={mod.slug}
                className={`flex flex-col justify-between rounded-2xl border bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                  isDone ? 'border-success/50' : 'border-border hover:border-border-strong'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-lg bg-accent-soft px-2.5 py-1 font-mono text-xs font-bold text-accent">
                        Module {mod.moduleNumber}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${DIFFICULTY_BADGE[mod.difficulty]}`}
                      >
                        {mod.difficulty}
                      </span>
                      <span className="text-xs text-muted">{mod.estimatedTime}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleComplete(mod.moduleNumber)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                        isDone
                          ? 'border-success/40 bg-success-soft text-success'
                          : 'border-border bg-surface-subtle text-muted hover:text-ink'
                      }`}
                      aria-label={
                        isDone
                          ? `Mark Module ${mod.moduleNumber} as incomplete`
                          : `Mark Module ${mod.moduleNumber} as complete`
                      }
                    >
                      {isDone ? (
                        <>
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                          Done
                        </>
                      ) : (
                        'Mark done'
                      )}
                    </button>
                  </div>

                  <Link href={href} className="group block">
                    <h3 className="mt-4 text-lg font-bold tracking-tight text-ink group-hover:text-accent">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {mod.subtitle}
                    </p>
                  </Link>

                  <div className="mt-4 rounded-xl border border-border bg-surface-subtle/60 p-3.5">
                    <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Key Deliverables
                    </div>
                    <ul className="space-y-1">
                      {mod.overview.whatItProduces.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-ink-secondary">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex flex-wrap gap-2 text-[11px] text-muted">
                    <span>{mod.lessonSections.length} lessons</span>
                    <span>·</span>
                    <span>{mod.repoExamples.length} repo examples</span>
                    <span>·</span>
                    <span>{mod.qa.length} Q&amp;As</span>
                  </div>
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    <span>Open Module</span>
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
