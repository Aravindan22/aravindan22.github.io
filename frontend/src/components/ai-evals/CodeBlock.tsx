'use client';

import { useState } from 'react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  badge?: string;
  caption?: string;
}

export function CodeBlock({
  code,
  language = 'text',
  title,
  badge,
  caption,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-[var(--code-bg)] text-[var(--code-text)] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/5 px-4 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {badge ? (
            <span className="truncate rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-300">
              {badge}
            </span>
          ) : null}
          {title ? (
            <span className="truncate text-xs font-medium text-slate-200">{title}</span>
          ) : null}
          {!title && !badge ? (
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {language}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {(title || badge) && language ? (
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {language}
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:bg-white/15"
            aria-label={copied ? 'Copied code' : 'Copy code'}
          >
            {copied ? (
              <>
                <svg className="h-3.5 w-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="m-0 font-mono text-xs leading-relaxed text-[var(--code-text)] sm:text-[13px]">
          <code>{code}</code>
        </pre>
      </div>
      {caption ? (
        <div className="border-t border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300">
          {caption}
        </div>
      ) : null}
    </div>
  );
}
