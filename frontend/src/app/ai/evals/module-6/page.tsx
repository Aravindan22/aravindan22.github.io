import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module6 } from '@/data/ai-evals/module-6';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 6: ${module6.title} — AI Evals`,
  description: module6.subtitle,
};

export default function EvalModule6Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 5);
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 7);
  return (
    <EvalModulePage
      module={module6}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
