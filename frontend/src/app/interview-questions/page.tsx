import type { Metadata } from 'next';
import interviewDataRaw from '@/data/interview-questions.json';
import type { InterviewQuestionsDataset } from '@/data/types';
import { InterviewBankExplorer } from '@/components/InterviewBankExplorer';

const interviewData = interviewDataRaw as InterviewQuestionsDataset;

export const metadata: Metadata = {
  title: 'Senior / Staff / Lead Interview Bank — Engineering Hub',
  description: '48 deep production architecture, agentic AI, distributed systems, and leadership interview questions.',
};

export default function InterviewQuestionsPage() {
  return <InterviewBankExplorer dataset={interviewData} />;
}
