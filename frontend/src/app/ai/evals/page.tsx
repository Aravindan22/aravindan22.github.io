import type { Metadata } from 'next';
import { AI_EVALS_MODULES } from '@/data/ai-evals';
import { EvalHubView } from '@/components/ai-evals/EvalHubView';

export const metadata: Metadata = {
  title: 'AI Evals Course — Engineering Hub',
  description:
    'A 7-module hands-on course on evaluating AI systems using the Beefcake Fitness support bot, companion repo artifacts, and Arize Phoenix tracing labs.',
};

export default function AIEvalsHubPage() {
  return <EvalHubView modules={AI_EVALS_MODULES} />;
}
