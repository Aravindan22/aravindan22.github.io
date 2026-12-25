import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module3 } from '@/data/ai-evals/module-3';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 3: ${module3.title} — AI Evals`,
  description: module3.subtitle,
};

export default function EvalModule3Page() {
  const prev = AI_EVALS_MODULES.find((m) => m.moduleNumber === 2);
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 4);
  return (
    <EvalModulePage
      module={module3}
      prevModule={prev ? { moduleNumber: prev.moduleNumber, title: prev.title } : undefined}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
