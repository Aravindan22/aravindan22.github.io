import Link from 'next/link';
import fastApiDataRaw from '@/data/fastapi-qa.json';
import interviewDataRaw from '@/data/interview-questions.json';
import type { FastApiDataset, InterviewQuestionsDataset } from '@/data/types';

const fastApiData = fastApiDataRaw as FastApiDataset;
const interviewData = interviewDataRaw as InterviewQuestionsDataset;

export default function HomePage() {
  const resources = [
    {
      href: '/fastapi/',
      title: 'FastAPI Interview Q&A',
      badge: `${fastApiData.total} Q&As · ${fastApiData.sections.length} Sections`,
      description:
        'Comprehensive Senior SWE FastAPI reference covering Basics, Core Fundamentals, Async & Concurrency, Security & Auth, Database & ORM, Performance & Scaling, Testing, and Architecture.',
      highlights: ['Instant search', 'Section & tag filters', 'Progress tracking'],
      accentClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      href: '/interview-questions/',
      title: 'Senior / Staff / Lead Interview Bank',
      badge: `${interviewData.total} Questions · ${interviewData.sections.length} Sections`,
      description:
        'Deep production architecture, distributed systems, agentic AI, MCP security, multi-tenant boundaries, metric validity, and Lead/Staff bar-raiser question bank with structured probes.',
      highlights: ['Kill-Shot Top 5', 'Antagonist Probes', 'Practiced tracker'],
      accentClass: 'bg-accent-soft text-accent',
    },
    {
      href: '/ai/evals/',
      title: 'AI Evals 7-Module Course',
      badge: '7 Modules · Arize Phoenix Labs',
      description:
        'Hands-on workbook grounded in the Beefcake Fitness support bot covering error analysis, rubrics, Cohen’s kappa, retrieval & tool evals, aligned LLM judges, multi-agent tracing, and CI gates.',
      highlights: ['Companion repo code', 'Module AI coach', 'Local progress'],
      accentClass: 'bg-warn-soft text-warn',
    },
  ];

  const externalLinks = [
    {
      href: process.env.NEXT_PUBLIC_PORTFOLIO_URL || '/',
      title: 'Portfolio',
      description: 'Main profile, experience timeline, and shipped systems.',
    },
    {
      href: 'https://aravindan22.github.io/resume.pdf',
      title: 'Resume (PDF)',
      description: 'Latest downloadable resume at the repository root.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <section className="mb-12 max-w-3xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
          <span className="h-2 w-2 rounded-full bg-success" />
          Static Engineering Prep Hub
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          Interview Prep &amp; Architecture Reference
        </h1>
        <p className="mt-4 text-base text-ink-secondary sm:text-lg">
          Curated, searchable study banks built for fast review. Progress is stored locally in your
          browser with zero backend dependencies.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {resources.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className={`inline-flex rounded-full px-3 py-1 font-mono text-xs font-medium ${item.accentClass}`}>
                  {item.badge}
                </span>
                <svg
                  className="h-5 w-5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-ink group-hover:text-accent">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                {item.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {item.highlights.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">
          Quick Links
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {externalLinks.map((link) => (
            <a
              key={link.title}
              href={link.href}
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-5 py-4 transition hover:border-border-strong hover:bg-surface-subtle"
            >
              <div>
                <div className="text-sm font-semibold text-ink">{link.title}</div>
                <div className="mt-0.5 text-xs text-muted">{link.description}</div>
              </div>
              <svg
                className="h-4 w-4 shrink-0 text-muted"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
