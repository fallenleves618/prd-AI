'use client'

export type IssuePriority = 'P0' | 'P1'
export type IssueStatus = 'open' | 'closed' | 'partial'
export type IssueSource = 'prd' | 'meeting' | 'manual' | 'code-scan'

export interface TrackedIssue {
  id: string
  desc: string
  priority: IssuePriority
  status: IssueStatus
  source: IssueSource
  section: string
  owner: string
  resolution?: string
  resolvedAt?: string
  resolvedBy?: string
}

export interface TDRisk {
  id: string
  desc: string
  affectedSection: string
  impact: string
  owner: string
  status: 'open' | 'closed'
  resolution?: string
}

export interface PhaseInfo {
  id: string
  name: string
  regions: string[]
  products: string[]
  status: 'done' | 'current' | 'pending'
}

export interface StepSnapshot {
  stepId: number
  stepName: string
  completedAt: string
  data: Record<string, unknown>
}

export interface WorkflowMetrics {
  p0Open: number
  p0Closed: number
  p1Open: number
  p1Closed: number
  allP0Closed: boolean
  tdReady: boolean
}

export interface WorkflowState {
  issues: TrackedIssue[]
  tdRisks: TDRisk[]
  phases: PhaseInfo[]
  selectedPhase: string | null
  responsibilitiesConfirmed: boolean
  designNotesCompleted: boolean
  stepSnapshots: Record<number, StepSnapshot>
}

export interface WorkflowActions {
  addIssue: (issue: TrackedIssue) => void
  updateIssue: (id: string, updates: Partial<TrackedIssue>) => void
  removeIssue: (id: string) => void
  addTDRisk: (risk: TDRisk) => void
  updateTDRisk: (id: string, updates: Partial<TDRisk>) => void
  setSelectedPhase: (id: string) => void
  setResponsibilitiesConfirmed: (value: boolean) => void
  setDesignNotesCompleted: (value: boolean) => void
  saveStepSnapshot: (snapshot: StepSnapshot) => void
}

export type WorkflowStore = WorkflowState & WorkflowActions & WorkflowMetrics
