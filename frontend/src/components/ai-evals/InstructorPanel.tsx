'use client';

import { useMemo, useState } from 'react';
import type {
  EvalInstructor,
  EvalLessonSection,
  EvalQAItem,
  EvalQuickLearn,
} from '@/data/ai-evals-types';
import { MarkdownRenderer, renderInline } from '../MarkdownRenderer';

interface InstructorPanelProps {
  instructor: EvalInstructor;
  moduleNumber: number;
  moduleTitle: string;
  qa: EvalQAItem[];
  quickLearns: EvalQuickLearn[];
  lessonSections: EvalLessonSection[];
}

interface SearchMatch {
  source: string;
  heading: string;
  body: string;
  score: number;
}

interface ChatEntry {
  id: string;
  prompt: string;
  response: string;
  tag: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function scoreText(queryTokens: string[], haystack: string): number {
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (lower.includes(token)) {
      score += 2;
      const wordBoundary = new RegExp(`\\b${token}\\b`, 'i');
      if (wordBoundary.test(lower)) score += 1;
    }
  }
  return score;
}

export function InstructorPanel({
  instructor,
  moduleNumber,
  moduleTitle,
  qa,
  quickLearns,
  lessonSections,
}: InstructorPanelProps) {
  const [question, setQuestion] = useState('');
  const [activePromptLabel, setActivePromptLabel] = useState<string | null>(
    instructor.guidedPrompts[0]?.label ?? null,
  );
  const [history, setHistory] = useState<ChatEntry[]>(() => {
    const first = instructor.guidedPrompts[0];
    if (!first) return [];
    return [
      {
        id: 'guided-0',
        prompt: first.prompt,
        response: first.response,
        tag: `Guided: ${first.label}`,
      },
    ];
  });

  const searchableCorpus = useMemo<Array<Omit<SearchMatch, 'score'>>>(() => {
    const items: Array<Omit<SearchMatch, 'score'>> = [];

    for (const gp of instructor.guidedPrompts) {
      items.push({
        source: 'Guided Prompt',
        heading: gp.prompt,
        body: gp.response,
      });
    }

    for (const q of qa) {
      items.push({
        source: `Module Q&A${q.category ? ` · ${q.category}` : ''}`,
        heading: q.question,
        body: q.answer,
      });
    }

    for (const ql of quickLearns) {
      items.push({
        source: 'Quick Learn',
        heading: ql.term,
        body: ql.takeaway,
      });
    }

    for (const sec of lessonSections) {
      items.push({
        source: 'Lesson Section',
        heading: sec.heading,
        body: [sec.content, ...(sec.keyPoints ?? [])].join(' '),
      });
    }

    return items;
  }, [instructor.guidedPrompts, lessonSections, qa, quickLearns]);

  const handleGuidedClick = (label: string, prompt: string, response: string) => {
    setActivePromptLabel(label);
    setHistory((prev) => [
      {
        id: `guided-${Date.now()}`,
        prompt,
        response,
        tag: `Guided: ${label}`,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;

    const tokens = tokenize(trimmed);
    const ranked = searchableCorpus
      .map((item) => ({
        ...item,
        score: scoreText(tokens, `${item.heading} ${item.body}`),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    let reply: string;
    let tag: string;

    if (ranked.length === 0) {
      reply =
        `I didn't find a direct keyword match in Module ${moduleNumber} ("${moduleTitle}") for "${trimmed}". ` +
        `Try one of the guided prompts above, or search terms like key metrics, error modes, Phoenix steps, or checklist items from this module.`;
      tag = 'No direct match';
    } else {
      reply = ranked
        .map((r) => `**${r.heading}** (${r.source})\n${r.body}`)
        .join('\n\n---\n\n');
      tag = `Matched ${ranked.length} module concept${ranked.length > 1 ? 's' : ''}`;
    }

    setActivePromptLabel(null);
    setHistory((prev) => [
      {
        id: `ask-${Date.now()}`,
        prompt: trimmed,
        response: reply,
        tag,
      },
      ...prev.slice(0, 7),
    ]);
    setQuestion('');
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft font-mono text-sm font-bold text-accent">
            M{moduleNumber}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold tracking-tight text-ink">{instructor.name}</h3>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                Built-in Module Tutor (Offline)
              </span>
            </div>
            <p className="text-xs font-medium text-muted">{instructor.role}</p>
          </div>
        </div>
        <span className="rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-[11px] text-muted">
          100% client-side keyword search
        </span>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
        {renderInline(instructor.greeting, 'inst-greeting')}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-success-soft/60 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-success">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Right Mindset
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {renderInline(instructor.mindset, 'inst-mindset')}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-warn-soft/70 p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-warn">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
              <path d="M12 9v4M12 17h.01" />
            </svg>
            Common Pitfall
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {renderInline(instructor.commonPitfall, 'inst-pitfall')}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
          Guided Coaching Prompts
        </div>
        <div className="flex flex-wrap gap-2">
          {instructor.guidedPrompts.map((gp) => {
            const active = activePromptLabel === gp.label;
            return (
              <button
                key={gp.label}
                type="button"
                onClick={() => handleGuidedClick(gp.label, gp.prompt, gp.response)}
                className={`rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition ${
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface-subtle text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                {gp.label}
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleAsk} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask ${instructor.name} about Module ${moduleNumber} concepts, metrics, or Phoenix...`}
          className="flex-1 rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-accent-2 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 dark:text-slate-950"
        >
          Search Tutor
        </button>
      </form>

      {history.length > 0 ? (
        <div className="mt-5 space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-border bg-surface-subtle/70 p-4"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">{entry.prompt}</span>
                <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-medium text-muted">
                  {entry.tag}
                </span>
              </div>
              <div className="mt-1">
                <MarkdownRenderer content={entry.response} />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
