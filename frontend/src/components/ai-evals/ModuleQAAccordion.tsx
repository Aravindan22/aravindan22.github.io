'use client';

import { useMemo, useState } from 'react';
import type { EvalQAItem, QADifficulty } from '@/data/ai-evals-types';

interface ModuleQAAccordionProps {
  items: EvalQAItem[];
}

const DIFFICULTY_STYLES: Record<QADifficulty, string> = {
  Core: 'bg-success-soft text-success',
  'Deep Dive': 'bg-accent-soft text-accent',
  Interview: 'bg-warn-soft text-warn',
};

export function ModuleQAAccordion({ items }: ModuleQAAccordionProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (items[0]) initial[items[0].id] = true;
    return initial;
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const difficulties = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (item.difficulty) set.add(item.difficulty);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && item.difficulty !== selectedDifficulty) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        (item.category ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, search, selectedCategory, selectedDifficulty]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    filtered.forEach((item) => {
      next[item.id] = true;
    });
    setOpenIds(next);
  };

  const collapseAll = () => {
    setOpenIds({});
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Q&As by keyword..."
            className="flex-1 rounded-lg border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:border-accent-2 focus:outline-none"
          />
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={expandAll}
              className="rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Expand all
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink"
            >
              Collapse all
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                Topic:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-accent text-white dark:text-slate-950'
                      : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          ) : null}

          {difficulties.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="ml-1 mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                Level:
              </span>
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    selectedDifficulty === diff
                      ? 'bg-accent-2 text-white dark:text-slate-950'
                      : 'bg-surface-subtle text-ink-secondary hover:text-ink'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          ) : null}

          <span className="ml-auto text-xs text-muted">
            Showing {filtered.length} of {items.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No Q&As match your current filter. Try clearing your search or selecting &ldquo;All&rdquo;.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isOpen = !!openIds[item.id];
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-border bg-surface transition hover:border-border-strong"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.category ? (
                        <span className="rounded bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-muted">
                          {item.category}
                        </span>
                      ) : null}
                      {item.difficulty ? (
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold ${DIFFICULTY_STYLES[item.difficulty]}`}
                        >
                          {item.difficulty}
                        </span>
                      ) : null}
                    </div>
                    <h4 className="text-sm font-semibold leading-snug text-ink sm:text-[15px]">
                      {item.question}
                    </h4>
                  </div>
                  <svg
                    className={`mt-1 h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? 'rotate-180 text-accent' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {isOpen ? (
                  <div className="border-t border-border bg-surface-subtle/40 px-5 py-4">
                    <div className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                      {item.answer}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
