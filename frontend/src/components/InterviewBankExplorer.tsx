'use client';

import { useEffect, useMemo, useState } from 'react';
import type { InterviewQuestionsDataset } from '@/data/types';
import { MarkdownRenderer } from './MarkdownRenderer';

const STORAGE_KEY = 'lead_interview_practiced_v1';

interface InterviewBankExplorerProps {
  dataset: InterviewQuestionsDataset;
}

export function InterviewBankExplorer({ dataset }: InterviewBankExplorerProps) {
  const [search, setSearch] = useState('');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [onlyKillShots, setOnlyKillShots] = useState(false);
  const [onlyProbes, setOnlyProbes] = useState(false);
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [practicedIds, setPracticedIds] = useState<Set<string>>(() => new Set());
  const [showContext, setShowContext] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setPracticedIds(new Set(parsed.filter((x) => typeof x === 'string')));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistPracticed = (next: Set<string>) => {
    setPracticedIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore storage errors
    }
  };

  const togglePracticed = (id: string) => {
    const next = new Set(practicedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    persistPracticed(next);
  };

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToQuestion = (id: string) => {
    setSelectedSection('all');
    setOnlyKillShots(false);
    setOnlyProbes(false);
    setSearch('');
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setTimeout(() => {
      const el = document.getElementById(`question-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const filteredQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.questions.filter((item) => {
      if (selectedSection !== 'all' && item.section !== selectedSection) return false;
      if (onlyKillShots && !item.isKillShot) return false;
      if (onlyProbes && !item.isAntagonistProbe) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.sectionTitle.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        item.bodyMarkdown.toLowerCase().includes(q)
      );
    });
  }, [dataset.questions, search, selectedSection, onlyKillShots, onlyProbes]);

  const practicedCount = practicedIds.size;
  const progressPct = dataset.total > 0 ? Math.round((practicedCount / dataset.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            {dataset.referenceDate} · {dataset.total} Questions
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Senior / Staff / Lead Interview Bank
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">{dataset.targetRole}</p>
        </div>

        <div className="w-full max-w-xs shrink-0 rounded-xl border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink-secondary">Practiced Progress</span>
            <span className="font-mono font-semibold text-accent">
              {hydrated ? `${practicedCount}/${dataset.total} (${progressPct}%)` : `0/${dataset.total} (0%)`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-success transition-all duration-300"
              style={{ width: `${hydrated ? progressPct : 0}%` }}
            />
          </div>
          {hydrated && practicedCount > 0 && (
            <button
              type="button"
              onClick={() => persistPracticed(new Set())}
              className="mt-2 text-[11px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              Reset practiced
            </button>
          )}
        </div>
      </div>

      {/* Quick-Start Top 5 Kill-Shots */}
      {dataset.quickStart.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-warn" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-secondary">
              Quick-Start Top 5 Kill-Shots
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {dataset.quickStart.map((pick) => (
              <button
                key={pick.id}
                type="button"
                onClick={() => jumpToQuestion(pick.id)}
                className="flex flex-col rounded-xl border border-border bg-surface p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-warn/60 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-warn-soft px-1.5 py-0.5 font-mono text-[10px] font-bold text-warn">
                    #{pick.rank} · {pick.id}
                  </span>
                </div>
                <div className="mt-2 text-xs font-semibold leading-snug text-ink">
                  {pick.topic}
                </div>
                <div className="mt-1.5 line-clamp-2 text-[11px] text-muted">
                  {pick.reason}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Collapsible reference panels */}
      <div className="mb-8 grid gap-3 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <button
            type="button"
            onClick={() => setShowContext((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
          >
            <span>Resume &amp; Scope Context</span>
            <span className="font-mono text-muted">{showContext ? '−' : '+'}</span>
          </button>
          {showContext && (
            <div className="border-t border-border px-4 py-3">
              <MarkdownRenderer content={dataset.resumeContextMarkdown} />
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <button
            type="button"
            onClick={() => setShowCheatSheet((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
          >
            <span>Red-Flag Cheat Sheet</span>
            <span className="font-mono text-muted">{showCheatSheet ? '−' : '+'}</span>
          </button>
          {showCheatSheet && (
            <div className="border-t border-border px-4 py-3">
              <MarkdownRenderer content={dataset.redFlagCheatSheetMarkdown} />
            </div>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by question ID, title, tag, or body text..."
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyKillShots((v) => !v)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                onlyKillShots
                  ? 'border-warn bg-warn-soft text-warn'
                  : 'border-border bg-surface text-ink-secondary hover:border-border-strong'
              }`}
            >
              Kill-Shots
            </button>
            <button
              type="button"
              onClick={() => setOnlyProbes((v) => !v)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                onlyProbes
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-border bg-surface text-ink-secondary hover:border-border-strong'
              }`}
            >
              Antagonist Probes
            </button>
            <button
              type="button"
              onClick={() => setOpenIds(new Set(filteredQuestions.map((q) => q.id)))}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={() => setOpenIds(new Set())}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Collapse all
            </button>
          </div>
        </div>

        {/* Section pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedSection('all')}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              selectedSection === 'all'
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            All Sections ({dataset.total})
          </button>
          {dataset.sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setSelectedSection(section.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                selectedSection === section.id
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
              }`}
            >
              {section.number}. {section.title} ({section.count})
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="mb-4 text-xs text-muted">
        Showing <span className="font-semibold text-ink">{filteredQuestions.length}</span> of{' '}
        {dataset.total} questions
      </div>

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-sm font-medium text-ink">No matching questions found.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedSection('all');
              setOnlyKillShots(false);
              setOnlyProbes(false);
            }}
            className="mt-4 rounded-lg bg-accent-soft px-4 py-2 text-xs font-medium text-accent transition hover:opacity-90"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((item) => {
            const isOpen = openIds.has(item.id);
            const isPracticed = hydrated && practicedIds.has(item.id);

            return (
              <article
                id={`question-${item.id}`}
                key={item.id}
                className={`overflow-hidden rounded-xl border bg-surface transition ${
                  isPracticed ? 'border-success/50' : 'border-border'
                } ${isOpen ? 'shadow-md' : 'shadow-sm hover:border-border-strong'}`}
              >
                <div className="flex items-start gap-3 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => togglePracticed(item.id)}
                    aria-label={isPracticed ? 'Mark as not practiced' : 'Mark as practiced'}
                    title={isPracticed ? 'Practiced' : 'Mark as practiced'}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                      isPracticed
                        ? 'border-success bg-success text-white dark:text-slate-950'
                        : 'border-border-strong bg-surface hover:border-accent'
                    }`}
                  >
                    {isPracticed && (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleOpen(item.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 items-start justify-between gap-4 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                          {item.id}
                        </span>
                        <span className="text-[11px] text-muted">{item.sectionTitle}</span>
                        {item.isKillShot && (
                          <span className="rounded-full bg-warn-soft px-2 py-0.5 text-[10px] font-semibold text-warn">
                            Kill-Shot
                          </span>
                        )}
                        {item.isAntagonistProbe && (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent">
                            Probe
                          </span>
                        )}
                      </div>
                      <h2 className={`text-sm font-semibold leading-snug sm:text-base ${isPracticed ? 'text-muted' : 'text-ink'}`}>
                        {item.title}
                      </h2>
                      {item.tags && item.tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-muted"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <svg
                      className={`mt-1 h-4 w-4 shrink-0 text-muted transition-transform ${
                        isOpen ? 'rotate-180 text-accent' : ''
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </div>

                {isOpen && (
                  <div className="border-t border-border bg-surface-subtle/40 px-4 py-5 sm:px-6 sm:pl-12">
                    <MarkdownRenderer content={item.bodyMarkdown} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
