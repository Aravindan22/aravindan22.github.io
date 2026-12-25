import type { Metadata } from 'next';
import fastApiDataRaw from '@/data/fastapi-qa.json';
import type { FastApiDataset } from '@/data/types';
import { FastApiExplorer } from '@/components/FastApiExplorer';

const fastApiData = fastApiDataRaw as FastApiDataset;

export const metadata: Metadata = {
  title: 'FastAPI Interview Q&A — Engineering Hub',
  description: 'Searchable Senior SWE FastAPI interview questions and answers across 8 sections.',
};

export default function FastApiPage() {
  return <FastApiExplorer dataset={fastApiData} />;
}
