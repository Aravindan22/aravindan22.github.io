'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { EvalDifficulty, EvalModuleData } from '@/data/ai-evals-types';
import { CodeBlock } from './CodeBlock';
import { InstructorPanel } from './InstructorPanel';
import { ModuleQAAccordion } from './ModuleQAAccordion';
import { MarkdownRenderer, renderInline } from '../MarkdownRenderer';

const STORAGE_COMPLETED_KEY = 'ai-evals-completed-modules-v1';

const DIFFICULTY_BADGE: Record<EvalDifficulty, string> = {
  Beginner: 'bg-success-soft text-success',
  Intermediate: 'bg-accent-soft text-accent',
  Advanced: 'bg-warn-soft text-warn',
};

const CALLOUT_STYLES = {
  info: 'border-accent-2/40 bg-accent-soft/70 text-ink',
  tip: 'border-success/40 bg-success-soft/70 text-ink',
  warning: 'border-warn/40 bg-warn-soft/80 text-ink',
};

const CALLOUT_LABEL = {
  info: 'Note',
  tip: 'Pro Tip',
  warning: 'Watch Out',
};

interface EvalModulePageProps {
  module: EvalModuleData;
  prevModule?: { moduleNumber: number; title: string };
  nextModule?: { moduleNumber: number; title: string };
}

export function EvalModulePage({ module, prevModule, nextModule }: EvalModulePageProps) {
  const checklistKey = `ai-evals-checklist-m${module.moduleNumber}-v1`;

  const [isCompleted, setIsCompleted] = useState(false);
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const completedRaw = localStorage.getItem(STORAGE_COMPLETED_KEY);
      if (completedRaw) {
        const parsed = JSON.parse(completedRaw);
        if (Array.isArray(parsed)) {
          setIsCompleted(parsed.includes(module.moduleNumber));
        }
      }

      const checklistRaw = localStorage.getItem(checklistKey);
      if (checklistRaw) {
        const parsed = JSON.parse(checklistRaw);
        if (Array.isArray(parsed)) {
          setCheckedItems(parsed.filter((i): i is number => typeof i === 'number'));
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [checklistKey, module.moduleNumber]);

  const toggleModuleCompleted = () => {
    setIsCompleted((prev) => {
      const nextValue = !prev;
      try {
        const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
        const current: number[] = raw ? JSON.parse(raw) : [];
        const updated = nextValue
          ? Array.from(new Set([...current, module.moduleNumber])).sort((a, b) => a - b)
          : current.filter((n) => n !== module.moduleNumber);
        localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return nextValue;
    });
  };

  const toggleChecklistItem = (index: number) => {
    setCheckedItems((prev) => {
      const updated = prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index].sort((a, b) => a - b);
      try {
        localStorage.setItem(checklistKey, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const checklistPct =
    module.checklist.length > 0
      ? Math.round((checkedItems.length / module.checklist.length) * 100)
      : 0;

  const tocLinks = [
    { id: 'overview', label: 'Overview' },
    ...(module.guide ? [{ id: 'guide', label: 'Guide' }] : []),
    { id: 'lessons', label: 'Deep Lesson' },
    { id: 'repo-examples', label: 'Repo Examples' },
    { id: 'phoenix-lab', label: 'Arize Phoenix Lab' },
    { id: 'instructor', label: 'AI Instructor' },
    { id: 'qa', label: 'Q&A Bank' },
    { id: 'checklist', label: 'Checklist' },
    { id: 'summary', label: 'Summary' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb & Top Prev/Next */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-ink">
            Hub
          </Link>
          <span>/</span>
          <Link href="/ai/evals/" className="hover:text-ink">
            AI Evals
          </Link>
          <span>/</span>
          <span className="font-semibold text-ink">Module {module.moduleNumber}</span>
        </nav>

        <div className="flex items-center gap-2">
          {prevModule ? (
            <Link
              href={`/ai/evals/module-${prevModule.moduleNumber}/`}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              ← Mod {prevModule.moduleNumber}
            </Link>
          ) : null}
          {nextModule ? (
            <Link
              href={`/ai/evals/module-${nextModule.moduleNumber}/`}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Mod {nextModule.moduleNumber} →
            </Link>
          ) : null}
        </div>
      </div>

      {/* Module Header */}
      <header className="rounded-3xl border border-border bg-surface p-6 shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-lg bg-accent-soft px-3 py-1 font-mono text-xs font-bold text-accent">
              Module {module.moduleNumber} of 7
            </span>
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFFICULTY_BADGE[module.difficulty]}`}
            >
              {module.difficulty}
            </span>
            <span className="text-xs text-muted">{module.estimatedTime}</span>
          </div>

          <button
            type="button"
            onClick={toggleModuleCompleted}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              hydrated && isCompleted
                ? 'border-success/40 bg-success-soft text-success'
                : 'border-border bg-surface-subtle text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            {hydrated && isCompleted ? (
              <>
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Completed
              </>
            ) : (
              'Mark Module Complete'
            )}
          </button>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {module.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary sm:text-base">
          {module.subtitle}
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href={module.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-medium text-ink transition hover:border-border-strong"
          >
            <span>Source Video</span>
            <svg className="h-3 w-3 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
          <a
            href={module.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-medium text-ink transition hover:border-border-strong"
          >
            <span>Companion Repo</span>
            <svg className="h-3 w-3 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>
      </header>

      {/* Quick Jump TOC */}
      <nav
        aria-label="Quick Jump"
        className="sticky top-16 z-30 -mx-4 mt-6 border-y border-border bg-bg/90 px-4 py-2.5 backdrop-blur-md sm:mx-0 sm:rounded-xl sm:border"
      >
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {tocLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-secondary transition hover:bg-surface-subtle hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>

      {/* 4-Card Structured Overview */}
      <section id="overview" className="mt-10 scroll-mt-32">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-ink">
          Module Overview
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent">
              What This Module Is
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {renderInline(module.overview.whatItIs, 'what-it-is')}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-success">
              What It Produces
            </h3>
            <ul className="mt-2 space-y-1.5">
              {module.overview.whatItProduces.map((item, idx) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-secondary">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                  <span>{renderInline(item, `prod-${idx}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-accent-2">
              Why It&rsquo;s Helpful
            </h3>
            <ul className="mt-2 space-y-1.5">
              {module.overview.whyItHelps.map((item, idx) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-secondary">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2" />
                  <span>{renderInline(item, `why-${idx}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-warn">
              How It&rsquo;s Done
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm text-ink-secondary">
              {module.overview.howItIsDone.map((item, idx) => (
                <li key={item}>{renderInline(item, `how-${idx}`)}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ASD-STE100 75% Step-by-Step Guide */}
      {module.guide ? (
        <section id="guide" className="mt-12 scroll-mt-32">
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                ASD-STE100 75% Guide
              </span>
              <span className="font-mono text-xs text-muted">
                {module.guide.steps.length} steps
              </span>
            </div>

            <h2 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {module.guide.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              <strong className="text-ink">Goal:</strong>{' '}
              {renderInline(module.guide.goal, 'guide-goal')}
            </p>

            <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Prerequisites
              </h3>
              <ul className="mt-2 space-y-1.5">
                {module.guide.prerequisites.map((prereq, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-ink-secondary">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2" />
                    <span>{renderInline(prereq, `guide-prereq-${idx}`)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ol className="mt-6 space-y-4">
              {module.guide.steps.map((step) => (
                <li
                  key={step.stepNumber}
                  className="rounded-2xl border border-border bg-bg p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold text-white dark:text-slate-950">
                      {step.stepNumber}
                    </span>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <h3 className="text-base font-bold text-ink">{step.title}</h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        <strong className="text-ink">Action:</strong>{' '}
                        {renderInline(step.action, `guide-action-${step.stepNumber}`)}
                      </p>
                      {step.command ? (
                        <CodeBlock
                          language={step.language ?? 'bash'}
                          code={step.command}
                        />
                      ) : null}
                      <div className="rounded-lg border border-success/30 bg-success-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                        <strong className="text-success">Check:</strong>{' '}
                        {renderInline(step.check, `guide-check-${step.stepNumber}`)}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-success/30 bg-success-soft/50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-success">
                  Expected Result
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {renderInline(module.guide.expectedResult, 'guide-expected')}
                </p>
              </div>
              <div className="rounded-xl border border-warn/30 bg-warn-soft/60 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-warn">
                  Common Mistake
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {renderInline(module.guide.commonMistake, 'guide-mistake')}
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Deep Lesson Sections */}
      <section id="lessons" className="mt-12 scroll-mt-32">
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Deep Lesson
          </h2>
          <p className="mt-1 text-sm text-muted">
            Core concepts, mental models, comparison tables, and practical examples.
          </p>
        </div>

        <div className="space-y-6">
          {module.lessonSections.map((sec) => (
            <article
              key={sec.id}
              id={sec.id}
              className="scroll-mt-32 rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold tracking-tight text-ink">{sec.heading}</h3>
              <div className="mt-3">
                <MarkdownRenderer content={sec.content} />
              </div>

              {sec.keyPoints && sec.keyPoints.length > 0 ? (
                <ul className="mt-4 space-y-2 rounded-xl border border-border bg-surface-subtle/60 p-4">
                  {sec.keyPoints.map((kp, kpIdx) => (
                    <li key={kp} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{renderInline(kp, `${sec.id}-kp-${kpIdx}`)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {sec.table ? (
                <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead className="bg-surface-subtle text-ink">
                      <tr>
                        {sec.table.headers.map((header, hIdx) => (
                          <th key={header} className="border-b border-border px-4 py-2.5 font-semibold">
                            {renderInline(header, `${sec.id}-th-${hIdx}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-ink-secondary">
                      {sec.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-surface-subtle/40">
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx} className="px-4 py-2.5 align-top">
                              {renderInline(cell, `${sec.id}-td-${rowIdx}-${cellIdx}`)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {sec.callout ? (
                <div className={`mt-4 rounded-xl border p-4 ${CALLOUT_STYLES[sec.callout.type]}`}>
                  <div className="mb-1 text-xs font-bold uppercase tracking-wider text-ink">
                    {CALLOUT_LABEL[sec.callout.type]}: {sec.callout.title}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {renderInline(sec.callout.body, `${sec.id}-callout`)}
                  </p>
                </div>
              ) : null}

              {sec.codeBlock ? (
                <CodeBlock
                  title={sec.codeBlock.title}
                  language={sec.codeBlock.language}
                  code={sec.codeBlock.code}
                  caption={sec.codeBlock.caption}
                />
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* Companion Repo Examples */}
      <section id="repo-examples" className="mt-12 scroll-mt-32">
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Companion Repo Examples
          </h2>
          <p className="mt-1 text-sm text-muted">
            Real artifacts and patterns from{' '}
            <a
              href={module.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              MarinaWyss/evaluating-ai-systems
            </a>
            .
          </p>
        </div>

        <div className="space-y-5">
          {module.repoExamples.map((ex, idx) => (
            <div key={`${ex.repoPath}-${idx}`} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
              <h3 className="text-base font-bold text-ink">{ex.title}</h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                {renderInline(ex.description, `ex-desc-${idx}`)}
              </p>
              <CodeBlock
                badge={ex.repoPath}
                language={ex.language}
                code={ex.code}
              />
              <div className="rounded-xl border border-border bg-accent-soft/50 px-4 py-3 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                <strong className="text-accent">Key Takeaway:</strong>{' '}
                {renderInline(ex.takeaway, `ex-takeaway-${idx}`)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Arize Phoenix Hands-On Lab */}
      <section id="phoenix-lab" className="mt-12 scroll-mt-32">
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              Arize Phoenix Hands-On Lab
            </span>
            <span className="font-mono text-xs text-muted">OpenTelemetry + Local UI</span>
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {module.phoenixGuide.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            {renderInline(module.phoenixGuide.description, 'phoenix-desc')}
          </p>
          <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-4 text-xs leading-relaxed text-ink-secondary sm:text-sm">
            <strong className="text-ink">Why Phoenix here?</strong>{' '}
            {renderInline(module.phoenixGuide.whyPhoenixHere, 'phoenix-why')}
          </div>

          <div className="mt-6 space-y-5">
            {module.phoenixGuide.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-2xl border border-border bg-bg p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-xs font-bold text-white dark:text-slate-950">
                    {step.stepNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-ink">{step.title}</h3>
                    <div className="mt-1.5">
                      <MarkdownRenderer content={step.instruction} />
                    </div>
                    {step.code ? (
                      <CodeBlock
                        language={step.language ?? 'python'}
                        code={step.code}
                      />
                    ) : null}
                    {step.uiTip ? (
                      <div className="mt-3 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs text-ink-secondary">
                        <strong className="text-accent-2">Phoenix UI Tip:</strong>{' '}
                        {renderInline(step.uiTip, `phoenix-tip-${step.stepNumber}`)}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive AI Eval Instructor */}
      <section id="instructor" className="mt-12 scroll-mt-32">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Module Coach
          </h2>
          <p className="mt-1 text-sm text-muted">
            Click a guided prompt or search this module&rsquo;s concepts and Q&amp;As directly in your browser.
          </p>
        </div>
        <InstructorPanel
          instructor={module.instructor}
          moduleNumber={module.moduleNumber}
          moduleTitle={module.title}
          qa={module.qa}
          quickLearns={module.quickLearns}
          lessonSections={module.lessonSections}
        />
      </section>

      {/* Q&A Accordion */}
      <section id="qa" className="mt-12 scroll-mt-32">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Q&amp;A &amp; Interview Practice ({module.qa.length})
          </h2>
          <p className="mt-1 text-sm text-muted">
            Filter by topic or difficulty to test your understanding before moving on.
          </p>
        </div>
        <ModuleQAAccordion items={module.qa} />
      </section>

      {/* Hands-On Checklist */}
      <section id="checklist" className="mt-12 scroll-mt-32">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-ink">
                Hands-On Checklist
              </h2>
              <p className="mt-1 text-xs text-muted">
                Progress is saved locally for Module {module.moduleNumber}.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-accent">
              {hydrated ? `${checkedItems.length}/${module.checklist.length} (${checklistPct}%)` : '...'}
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-success transition-all duration-300"
              style={{ width: `${hydrated ? checklistPct : 0}%` }}
            />
          </div>

          <ul className="mt-5 space-y-2.5">
            {module.checklist.map((item, idx) => {
              const checked = hydrated && checkedItems.includes(idx);
              return (
                <li key={idx}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5 transition hover:border-border-strong">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklistItem(idx)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-[var(--accent)]"
                    />
                    <span
                      className={`text-sm leading-relaxed ${
                        checked ? 'text-muted line-through' : 'text-ink-secondary'
                      }`}
                    >
                      {renderInline(item, `chk-${idx}`)}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Summary & Quick Learns */}
      <section id="summary" className="mt-12 scroll-mt-32 space-y-5">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-xl font-bold tracking-tight text-ink">Module Summary</h2>
          <ul className="mt-3 space-y-2">
            {module.summary.bullets.map((bullet, bIdx) => (
              <li key={bullet} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{renderInline(bullet, `sum-${bIdx}`)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl border border-border bg-accent-soft/60 p-4 text-sm text-ink-secondary">
            <strong className="text-accent">Bridge to Next Module:</strong>{' '}
            {renderInline(module.summary.nextModuleBridge, 'sum-bridge')}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-xl font-bold tracking-tight text-ink">Quick Learns</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {module.quickLearns.map((ql, qlIdx) => (
              <div
                key={ql.term}
                className="rounded-xl border border-border bg-surface-subtle/60 p-4"
              >
                <div className="text-sm font-bold text-ink">{ql.term}</div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  {renderInline(ql.takeaway, `ql-${qlIdx}`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Navigation CTA */}
      <footer className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        {prevModule ? (
          <Link
            href={`/ai/evals/module-${prevModule.moduleNumber}/`}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-ink transition hover:border-border-strong"
          >
            <span>←</span>
            <span>
              <span className="block text-[11px] text-muted">Previous</span>
              Module {prevModule.moduleNumber}: {prevModule.title}
            </span>
          </Link>
        ) : (
          <Link
            href="/ai/evals/"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-ink transition hover:border-border-strong"
          >
            <span>← Back to AI Evals Hub</span>
          </Link>
        )}

        {nextModule ? (
          <Link
            href={`/ai/evals/module-${nextModule.moduleNumber}/`}
            className="inline-flex items-center justify-end gap-2 rounded-xl bg-accent px-5 py-3 text-right text-sm font-semibold text-white transition hover:opacity-90 dark:text-slate-950"
          >
            <span>
              <span className="block text-[11px] opacity-80">Next Module</span>
              Module {nextModule.moduleNumber}: {nextModule.title}
            </span>
            <span>→</span>
          </Link>
        ) : (
          <Link
            href="/ai/evals/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-success px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 dark:text-slate-950"
          >
            <span>Finish &amp; Return to Hub →</span>
          </Link>
        )}
      </footer>
    </div>
  );
}
