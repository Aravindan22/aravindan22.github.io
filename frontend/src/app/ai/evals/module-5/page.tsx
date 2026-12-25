import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module5 } from '@/data/ai-evals/module-5';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 5: ${module5.title} — AI Evals`,
  description: module5.subtitle,
};

export default function EvalModule5Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 4);
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 6);
  return (
    <EvalModulePage
      module={module5}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
