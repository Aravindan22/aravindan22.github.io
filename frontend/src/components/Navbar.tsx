'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';

const PORTFOLIO_URL = process.env.NEXT_PUBLIC_PORTFOLIO_URL || '/';

const NAV_ITEMS = [
  { href: '/', label: 'Hub' },
  { href: '/fastapi/', label: 'FastAPI Q&A' },
  { href: '/interview-questions/', label: 'Interview Bank' },
  { href: '/ai/evals/', label: 'AI Evals' },
];

export function Navbar() {
  const pathname = usePathname() || '/';

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '';
    return pathname.startsWith(href.replace(/\/$/, ''));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-ink sm:text-base"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft font-mono text-xs font-bold text-accent">
              AN
            </span>
            <span className="hidden sm:inline">Engineering Hub</span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'bg-accent-soft text-accent'
                      : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={PORTFOLIO_URL}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-border-strong hover:text-ink sm:text-sm"
          >
            <span>Portfolio</span>
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
