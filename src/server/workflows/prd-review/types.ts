export type {
  ResponsibilityRow,
  FEChangeItem,
  FEChangeMap,
  ApiChangeItem,
  RegressionItem,
  PhaseItem,
  PrdReviewAnalysisResult,
} from '@/shared/types/prd-review'

import type {
  ResponsibilityRow,
  FEChangeMap,
  ApiChangeItem,
  RegressionItem,
  PhaseItem,
} from '@/shared/types/prd-review'

export interface AnalyzePrdReviewInput {
  workflowId: string
  stepId: string
  prdUrl: string
  figmaUrl?: string
  jiraTicket?: string
  relatedDocs?: string[]
  repoContext?: string[]
  skillId: string
}

export interface ConfluenceDocument {
  sourceUrl: string
  pageId: string
  title: string
  body: string
  sections: Array<{
    heading: string
    summary: string
  }>
  linkedDocs: Array<{
    title: string
    url: string
    type: 'confluence' | 'figma' | 'jira' | 'external'
  }>
}

export interface LLMAnalysisOutput {
  sections: Array<{ heading: string; summary: string }>
  impactedModules: Array<{ module: string; matchedKeywords: string[]; paths: string[] }>
  boundaryQuestions: Array<{ id: string; priority: 'P0' | 'P1'; owner: string; question: string }>
  openIssues: Array<{ id: string; desc: string; priority: 'P0' | 'P1'; owner: string; source: 'prd' | 'code-scan' }>
  responsibilities: ResponsibilityRow[]
  feChanges: FEChangeMap
  apiChanges: ApiChangeItem[]
  regression: RegressionItem[]
  missingInfo: string[]
  phases: PhaseItem[]
}
