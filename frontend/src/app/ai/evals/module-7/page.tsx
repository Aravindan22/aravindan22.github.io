import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module7 } from '@/data/ai-evals/module-7';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 7: ${module7.title} — AI Evals`,
  description: module7.subtitle,
};

export default function EvalModule7Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 6);
  return (
    <EvalModulePage
      module={module7}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
    />
  );
}
