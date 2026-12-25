export type EvalModuleNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type EvalDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type QADifficulty = 'Core' | 'Deep Dive' | 'Interview';

export interface EvalModuleOverview {
  whatItIs: string;
  whatItProduces: string[];
  whyItHelps: string[];
  howItIsDone: string[];
}

export interface EvalCallout {
  type: 'info' | 'tip' | 'warning';
  title: string;
  body: string;
}

export interface EvalCodeBlock {
  title: string;
  language: string;
  code: string;
  caption?: string;
}

export interface EvalTable {
  headers: string[];
  rows: string[][];
}

export interface EvalLessonSection {
  id: string;
  heading: string;
  content: string;
  keyPoints?: string[];
  table?: EvalTable;
  callout?: EvalCallout;
  codeBlock?: EvalCodeBlock;
}

export interface EvalRepoExample {
  title: string;
  repoPath: string;
  description: string;
  language: string;
  code: string;
  takeaway: string;
}

export interface EvalPhoenixStep {
  stepNumber: number;
  title: string;
  instruction: string;
  code?: string;
  language?: string;
  uiTip?: string;
}

export interface EvalPhoenixGuide {
  title: string;
  description: string;
  whyPhoenixHere: string;
  steps: EvalPhoenixStep[];
}

export interface EvalGuidedPrompt {
  label: string;
  prompt: string;
  response: string;
}

export interface EvalInstructor {
  name: string;
  role: string;
  greeting: string;
  mindset: string;
  commonPitfall: string;
  guidedPrompts: EvalGuidedPrompt[];
}

export interface EvalQAItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  difficulty?: QADifficulty;
}

export interface EvalSummary {
  bullets: string[];
  nextModuleBridge: string;
}

export interface EvalQuickLearn {
  term: string;
  takeaway: string;
}

export interface EvalGuideStep {
  stepNumber: number;
  title: string;
  action: string;
  check: string;
  command?: string;
  language?: string;
}

export interface EvalModuleGuide {
  title: string;
  goal: string;
  prerequisites: string[];
  steps: EvalGuideStep[];
  expectedResult: string;
  commonMistake: string;
}

export interface EvalModuleData {
  moduleNumber: EvalModuleNumber;
  slug: string;
  title: string;
  subtitle: string;
  estimatedTime: string;
  difficulty: EvalDifficulty;
  videoUrl: string;
  repoUrl: string;
  overview: EvalModuleOverview;
  guide?: EvalModuleGuide;
  lessonSections: EvalLessonSection[];
  repoExamples: EvalRepoExample[];
  phoenixGuide: EvalPhoenixGuide;
  instructor: EvalInstructor;
  qa: EvalQAItem[];
  summary: EvalSummary;
  quickLearns: EvalQuickLearn[];
  checklist: string[];
}
