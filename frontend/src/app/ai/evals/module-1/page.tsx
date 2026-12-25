import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { module1 } from '@/data/ai-evals/module-1';
import { EvalModulePage } from '@/components/ai-evals/EvalModulePage';

export const metadata: Metadata = {
  title: `Module 1: ${module1.title} — AI Evals`,
  description: module1.subtitle,
};

export default function EvalModule1Page() {
  const next = AI_EVALS_MODULES.find((m) => m.moduleNumber === 2);
  return (
    <EvalModulePage
      module={module1}
      nextModule={next ? { moduleNumber: next.moduleNumber, title: next.title } : undefined}
    />
  );
}
