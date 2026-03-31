'use client'

import React, { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { INITIAL_ISSUES, INITIAL_PHASES } from './mock'
import { getWorkflowMetrics } from './selectors'
import type { StepSnapshot, TDRisk, TrackedIssue, WorkflowStore } from './types'

const WorkflowContext = createContext<WorkflowStore | null>(null)

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<TrackedIssue[]>(INITIAL_ISSUES)
  const [tdRisks, setTDRisks] = useState<TDRisk[]>([])
  const [phases] = useState(INITIAL_PHASES)
  const [selectedPhase, setSelectedPhase] = useState<string | null>('p2')
  const [responsibilitiesConfirmed, setResponsibilitiesConfirmed] = useState(false)
  const [designNotesCompleted, setDesignNotesCompleted] = useState(false)
  const [stepSnapshots, setStepSnapshots] = useState<Record<number, StepSnapshot>>({})

  const saveStepSnapshot = useCallback((snapshot: StepSnapshot) => {
    setStepSnapshots(prev => ({ ...prev, [snapshot.stepId]: snapshot }))
  }, [])

  const addIssue = useCallback((issue: TrackedIssue) => {
    setIssues(prev => [...prev, issue])
  }, [])

  const updateIssue = useCallback((id: string, updates: Partial<TrackedIssue>) => {
    setIssues(prev => prev.map(issue => (issue.id === id ? { ...issue, ...updates } : issue)))
  }, [])

  const removeIssue = useCallback((id: string) => {
    setIssues(prev => prev.filter(issue => issue.id !== id))
  }, [])

  const addTDRisk = useCallback((risk: TDRisk) => {
    setTDRisks(prev => [...prev, risk])
  }, [])

  const updateTDRisk = useCallback((id: string, updates: Partial<TDRisk>) => {
    setTDRisks(prev => prev.map(risk => (risk.id === id ? { ...risk, ...updates } : risk)))
  }, [])

  const metrics = getWorkflowMetrics(issues, responsibilitiesConfirmed)

  const value = useMemo<WorkflowStore>(() => ({
    issues,
    tdRisks,
    phases,
    selectedPhase,
    responsibilitiesConfirmed,
    designNotesCompleted,
    stepSnapshots,
    addIssue,
    updateIssue,
    removeIssue,
    addTDRisk,
    updateTDRisk,
    setSelectedPhase,
    setResponsibilitiesConfirmed,
    setDesignNotesCompleted,
    saveStepSnapshot,
    ...metrics,
  }), [
    issues,
    tdRisks,
    phases,
    selectedPhase,
    responsibilitiesConfirmed,
    designNotesCompleted,
    stepSnapshots,
    addIssue,
    updateIssue,
    removeIssue,
    addTDRisk,
    updateTDRisk,
    metrics,
  ])

  return (
    <WorkflowContext.Provider value={value}>
      {children}
    </WorkflowContext.Provider>
  )
}

export function useWorkflow() {
  const context = useContext(WorkflowContext)

  if (!context) {
    throw new Error('useWorkflow must be inside WorkflowProvider')
  }

  return context
}
