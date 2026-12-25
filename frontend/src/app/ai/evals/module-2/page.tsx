import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module2 } from '@/data/ai-evals/module-2';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 2: ${module2.title} — AI Evals`,
  description: module2.subtitle,
};

export default function EvalModule2Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 1);
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 3);
  return (
    <EvalModulePage
      module={module2}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
