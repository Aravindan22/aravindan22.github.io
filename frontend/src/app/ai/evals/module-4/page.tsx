import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module4 } from '@/data/ai-evals/module-4';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 4: ${module4.title} — AI Evals`,
  description: module4.subtitle,
};

export default function EvalModule4Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 3);
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 5);
  return (
    <EvalModulePage
      module={module4}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
