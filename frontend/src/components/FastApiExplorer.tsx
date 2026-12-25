'use client';

import { useEffect, useMemo, useState } from 'react';
import type { FastApiDataset } from '@/data/types';

const STORAGE_KEY = 'fastapi_qa_done_v1';

interface FastApiExplorerProps {
  dataset: FastApiDataset;
}

export function FastApiExplorer({ dataset }: FastApiExplorerProps) {
  const [search, setSearch] = useState('');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [doneIds, setDoneIds] = useState<Set<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDoneIds(new Set(parsed.filter((x) => typeof x === 'string')));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistDone = (next: Set<string>) => {
    setDoneIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // ignore storage errors
    }
  };

  const toggleDone = (id: string) => {
    const next = new Set(doneIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    persistDone(next);
  };

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sectionColorMap = useMemo(() => {
    const map = new Map<string, string>();
    dataset.sections.forEach((s) => map.set(s.id, s.color));
    return map;
  }, [dataset.sections]);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    dataset.items.forEach((item) => {
      (item.tags || []).forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 24)
      .map(([tag, count]) => ({ tag, count }));
  }, [dataset.items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.items.filter((item) => {
      if (selectedSection !== 'all' && item.section !== selectedSection) return false;
      if (selectedTag !== 'all' && !(item.tags || []).includes(selectedTag)) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.sectionLabel.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q)) ||
        item.answerHtml.toLowerCase().includes(q)
      );
    });
  }, [dataset.items, search, selectedSection, selectedTag]);

  const doneCount = doneIds.size;
  const progressPct = dataset.total > 0 ? Math.round((doneCount / dataset.total) * 100) : 0;

  const expandAllVisible = () => {
    setOpenIds(new Set(filteredItems.map((i) => i.id)));
  };

  const collapseAll = () => {
    setOpenIds(new Set());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header & progress */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Senior SWE Reference
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            FastAPI Interview Q&amp;A
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            {dataset.total} curated questions across {dataset.sections.length} engineering topics.
          </p>
        </div>

        <div className="w-full max-w-xs rounded-xl border border-border bg-surface p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink-secondary">Study Progress</span>
            <span className="font-mono font-semibold text-accent">
              {hydrated ? `${doneCount}/${dataset.total} (${progressPct}%)` : `0/${dataset.total} (0%)`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${hydrated ? progressPct : 0}%` }}
            />
          </div>
          {hydrated && doneCount > 0 && (
            <button
              type="button"
              onClick={() => persistDone(new Set())}
              className="mt-2 text-[11px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              Reset progress
            </button>
          )}
        </div>
      </div>

      {/* Controls */}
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
              placeholder="Search questions, answers, concepts, or tags..."
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={expandAllVisible}
              className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={collapseAll}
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
            All ({dataset.total})
          </button>
          {dataset.sections.map((section) => {
            const active = selectedSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setSelectedSection(section.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: section.color }}
                />
                <span>{section.label}</span>
                <span className="font-mono text-[11px] opacity-75">{section.count}</span>
              </button>
            );
          })}
        </div>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted">Tags:</span>
            <button
              type="button"
              onClick={() => setSelectedTag('all')}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                selectedTag === 'all'
                  ? 'bg-accent text-white dark:text-slate-950'
                  : 'bg-surface-subtle text-ink-secondary hover:text-ink'
              }`}
            >
              All
            </button>
            {allTags.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  selectedTag === tag
                    ? 'bg-accent text-white dark:text-slate-950'
                    : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                }`}
              >
                {tag} <span className="opacity-60">({count})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="mb-4 text-xs text-muted">
        Showing <span className="font-semibold text-ink">{filteredItems.length}</span> of{' '}
        {dataset.total} questions
      </div>

      {/* Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-sm font-medium text-ink">No matching questions found.</p>
          <p className="mt-1 text-xs text-muted">
            Try clearing your search or selecting a different section/tag.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedSection('all');
              setSelectedTag('all');
            }}
            className="mt-4 rounded-lg bg-accent-soft px-4 py-2 text-xs font-medium text-accent transition hover:opacity-90"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isOpen = openIds.has(item.id);
            const isDone = hydrated && doneIds.has(item.id);
            const dotColor = sectionColorMap.get(item.section) || '#60a5fa';

            return (
              <article
                key={item.id}
                className={`overflow-hidden rounded-xl border bg-surface transition ${
                  isDone ? 'border-success/50' : 'border-border'
                } ${isOpen ? 'shadow-md' : 'shadow-sm hover:border-border-strong'}`}
              >
                <div className="flex items-start gap-3 p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => toggleDone(item.id)}
                    aria-label={isDone ? 'Mark as not studied' : 'Mark as studied'}
                    title={isDone ? 'Studied' : 'Mark as studied'}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${
                      isDone
                        ? 'border-success bg-success text-white dark:text-slate-950'
                        : 'border-border-strong bg-surface hover:border-accent'
                    }`}
                  >
                    {isDone && (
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
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dotColor }} />
                          {item.sectionLabel}
                        </span>
                        <span className="font-mono text-[11px] text-muted">{item.id}</span>
                      </div>
                      <h2 className={`text-sm font-semibold leading-snug sm:text-base ${isDone ? 'text-muted' : 'text-ink'}`}>
                        {item.question}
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
                    <div
                      className="qa-html"
                      dangerouslySetInnerHTML={{ __html: item.answerHtml }}
                    />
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
