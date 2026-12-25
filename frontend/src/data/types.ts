export interface FastApiItem {
  id: string;
  section: string;
  sectionLabel: string;
  question: string;
  answerHtml: string;
  tags: string[];
}

export interface FastApiSection {
  id: string;
  label: string;
  color: string;
  count: number;
}

export interface FastApiDataset {
  total: number;
  sections: FastApiSection[];
  items: FastApiItem[];
}

export interface LeadQuestion {
  id: string;
  section: string;
  sectionTitle: string;
  title: string;
  category?: string;
  difficulty?: string;
  tags: string[];
  isKillShot: boolean;
  isAntagonistProbe: boolean;
  bodyMarkdown: string;
}

export interface LeadSection {
  id: string;
  number: number;
  title: string;
  scope: string;
  count: number;
}

export interface KillShotPick {
  rank: number;
  id: string;
  topic: string;
  reason: string;
}

export interface InterviewQuestionsDataset {
  title: string;
  targetRole: string;
  referenceDate: string;
  scopeRule: string;
  total: number;
  resumeContextMarkdown: string;
  quickStart: KillShotPick[];
  sections: LeadSection[];
  questions: LeadQuestion[];
  redFlagCheatSheetMarkdown: string;
}

export interface ResourceLink {
  slug: string;
  title: string;
  description: string;
  href: string;
  count?: number;
}
