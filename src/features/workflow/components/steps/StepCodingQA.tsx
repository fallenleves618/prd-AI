'use client'

import React, { useState } from 'react'
import { PHASES, MOCK_QA_RESULTS, MOCK_TASKS } from './coding-qa/data'
import type { CodingPhase } from './coding-qa/types'
import {
  CodingPhaseView,
  DesignPhaseView,
  DiffPhaseView,
  PhaseStepper,
  QAReviewPhaseView,
  TaskSelector,
} from './coding-qa/views'

interface StepCodingQAProps {
  status: string
  onGatePass: () => void
}

export default function StepCodingQA({ status, onGatePass }: StepCodingQAProps) {
  const [activePhase, setActivePhase] = useState<CodingPhase>('design')
  const [activeTaskIdx, setActiveTaskIdx] = useState(0)
  const [taskStatuses, setTaskStatuses] = useState<Record<string, string>>(
    Object.fromEntries(MOCK_TASKS.map(task => [task.id, 'pending']))
  )

  const [designGenerated, setDesignGenerated] = useState(false)
  const [designConfirmed, setDesignConfirmed] = useState(false)
  const [supplementNotes, setSupplementNotes] = useState('')

  const [diffGenerated, setDiffGenerated] = useState(false)
  const [diffApproved, setDiffApproved] = useState(false)
  const [diffRejected, setDiffRejected] = useState(false)

  const [codeWritten, setCodeWritten] = useState(false)
  const [isWriting, setIsWriting] = useState(false)

  const [qaUrl, setQaUrl] = useState('')
  const [qaRunning, setQaRunning] = useState(false)
  const [qaComplete, setQaComplete] = useState(false)
  const [taskDone, setTaskDone] = useState(false)

  const currentTask = MOCK_TASKS[activeTaskIdx]
  const phaseIndex = PHASES.findIndex(phase => phase.id === activePhase)

  const resetTaskFlow = (taskIndex?: number) => {
    if (typeof taskIndex === 'number') {
      setActiveTaskIdx(taskIndex)
    }
    setActivePhase('design')
    setDesignGenerated(false)
    setDesignConfirmed(false)
    setDiffGenerated(false)
    setDiffApproved(false)
    setDiffRejected(false)
    setCodeWritten(false)
    setQaComplete(false)
    setTaskDone(false)
  }

  const handleGenerateDesign = () => {
    setTimeout(() => setDesignGenerated(true), 1500)
    setDesignGenerated(false)
    setDesignConfirmed(false)
  }

  const handleConfirmDesign = () => {
    setDesignConfirmed(true)
    setTimeout(() => setActivePhase('diff-preview'), 500)
  }

  const handleGenerateDiff = () => {
    setTimeout(() => setDiffGenerated(true), 1500)
    setDiffGenerated(false)
    setDiffApproved(false)
    setDiffRejected(false)
  }

  const handleApproveDiff = () => {
    setDiffApproved(true)
    setTimeout(() => setActivePhase('coding'), 500)
  }

  const handleRejectDiff = () => {
    setDiffRejected(true)
    setTimeout(() => {
      setDiffRejected(false)
      setDiffGenerated(false)
    }, 1000)
  }

  const handleWriteCode = () => {
    setIsWriting(true)
    setTimeout(() => {
      setIsWriting(false)
      setCodeWritten(true)
      setTimeout(() => setActivePhase('qa-review'), 800)
    }, 2000)
  }

  const handleRunQA = () => {
    if (!qaUrl.trim()) return
    setQaRunning(true)
    setTimeout(() => {
      setQaRunning(false)
      setQaComplete(true)
    }, 2500)
  }

  const handleTaskDone = () => {
    setTaskDone(true)
    setTaskStatuses(prev => ({ ...prev, [currentTask.id]: 'done' }))
  }

  const passCount = MOCK_QA_RESULTS.filter(result => result.status === 'pass').length
  const failCount = MOCK_QA_RESULTS.filter(result => result.status === 'fail').length

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <TaskSelector
        tasks={MOCK_TASKS}
        activeTaskIdx={activeTaskIdx}
        taskStatuses={taskStatuses}
        onSelect={(index) => resetTaskFlow(index)}
      />

      <PhaseStepper
        phases={PHASES}
        activePhase={activePhase}
        phaseIndex={phaseIndex}
        onSelect={setActivePhase}
      />

      <div className="min-h-[400px]">
        {activePhase === 'design' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <DesignPhaseView
              currentTaskTitle={currentTask.title}
              designGenerated={designGenerated}
              designConfirmed={designConfirmed}
              supplementNotes={supplementNotes}
              onSupplementNotesChange={setSupplementNotes}
              onGenerateDesign={handleGenerateDesign}
              onConfirmDesign={handleConfirmDesign}
            />
          </div>
        )}

        {activePhase === 'diff-preview' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <DiffPhaseView
              diffGenerated={diffGenerated}
              diffApproved={diffApproved}
              diffRejected={diffRejected}
              onGenerateDiff={handleGenerateDiff}
              onRejectDiff={handleRejectDiff}
              onApproveDiff={handleApproveDiff}
            />
          </div>
        )}

        {activePhase === 'coding' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <CodingPhaseView
              codeWritten={codeWritten}
              isWriting={isWriting}
              onWriteCode={handleWriteCode}
            />
          </div>
        )}

        {activePhase === 'qa-review' && (
          <QAReviewPhaseView
            qaUrl={qaUrl}
            qaRunning={qaRunning}
            qaComplete={qaComplete}
            taskDone={taskDone}
            failCount={failCount}
            passCount={passCount}
            onQaUrlChange={setQaUrl}
            onRunQA={handleRunQA}
            onRollback={() => resetTaskFlow()}
            onTaskDone={handleTaskDone}
          />
        )}
      </div>
    </div>
  )
}
