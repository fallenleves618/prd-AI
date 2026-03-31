export interface ResponsibilityRow {
  module: string
  ucFe: string
  ucBe: string
  other: string
  otherTeam: string
}

export interface FEChangeItem {
  path: string
  action: 'create' | 'modify'
  desc: string
  impact: 'high' | 'medium' | 'low'
}

export type FEChangeMap = Record<string, FEChangeItem[]>

export interface ApiChangeItem {
  method: 'GET' | 'POST'
  path: string
  change: string
  fields: string
  caller: string
  status: 'confirmed' | 'tbd'
}

export interface RegressionItem {
  priority: 'P0' | 'P1'
  region: string
  product: string
  scenario: string
  expected: string
  note: string
}

export interface PhaseItem {
  id: string
  name: string
  regions: string[]
  products: string[]
  status: 'done' | 'current' | 'pending'
}

export interface PrdReviewAnalysisResult {
  workflowId: string
  stepId: string
  skill: {
    id: string
    version: string
    repo: string
    team: string
  }
  prd: {
    sourceUrl: string
    pageId: string
    title: string
    body: string
    sections: Array<{ heading: string; summary: string }>
    linkedDocs: Array<{ title: string; url: string; type: string }>
  }
  ownership: {
    own: string[]
    coOwn: string[]
    notOwn: string[]
  }
  repoScan: {
    repo: string
    scanRoots: string[]
    impactedModules: Array<{
      module: string
      matchedKeywords: string[]
      paths: string[]
    }>
  }
  boundaryQuestions: Array<{
    id: string
    priority: 'P0' | 'P1'
    owner: string
    question: string
    reason: string
  }>
  openIssues: Array<{
    id: string
    desc: string
    priority: 'P0' | 'P1'
    owner: string
    source: 'prd' | 'code-scan'
  }>
  report: {
    scope: {
      repo: string
      team: string
      dimensions: string[]
    }
    responsibilities: ResponsibilityRow[]
    feChanges: FEChangeMap
    apiChanges: ApiChangeItem[]
    regression: RegressionItem[]
    scanSummary: Array<{
      module: string
      matchedKeywords: string[]
      paths: string[]
    }>
    missingInfo: string[]
    phases: PhaseItem[]
  }
}
