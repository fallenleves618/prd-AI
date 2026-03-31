'use client'

import React, { useState, useCallback } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  FileSearch, MessageSquare, Cpu, Code2,
  ChevronRight, Lock, CheckCircle2, Circle,
  PanelRightOpen, PanelRightClose,
  AlertTriangle, ShieldAlert, ShieldCheck, TrendingUp,
  FileJson, Download
} from 'lucide-react'
import type { StepSnapshot } from '../model/WorkflowContext'
import { WorkflowProvider, useWorkflow } from '../model/WorkflowContext'
import StepPrdReview from './steps/StepPrdReview'
import StepMeetingReview from './steps/StepMeetingReview'
import StepTechnicalDesign from './steps/StepTechnicalDesign'
import StepCodingQA from './steps/StepCodingQA'

type StepStatus = 'locked' | 'active' | 'completed'

interface StepDef {
  id: number
  title: string
  subtitle: string
  icon: React.ElementType
  color: string
  bgGradient: string
  borderColor: string
  glowColor: string
}

const STEPS: StepDef[] = [
  { id: 1, title: 'PRD 评审', subtitle: '需求理解与职责确认', icon: FileSearch, color: 'text-amber-400', bgGradient: 'from-amber-500/10 to-amber-600/5', borderColor: 'border-amber-500/30', glowColor: 'shadow-amber-500/20' },
  { id: 2, title: '评审会议', subtitle: '问题追踪与风险管理', icon: MessageSquare, color: 'text-emerald-400', bgGradient: 'from-emerald-500/10 to-emerald-600/5', borderColor: 'border-emerald-500/30', glowColor: 'shadow-emerald-500/20' },
  { id: 3, title: '技术设计', subtitle: 'TD 方案与任务拆分', icon: Cpu, color: 'text-blue-400', bgGradient: 'from-blue-500/10 to-blue-600/5', borderColor: 'border-blue-500/30', glowColor: 'shadow-blue-500/20' },
  { id: 4, title: '代码执行', subtitle: 'Coding & QA 验证', icon: Code2, color: 'text-violet-400', bgGradient: 'from-violet-500/10 to-violet-600/5', borderColor: 'border-violet-500/30', glowColor: 'shadow-violet-500/20' },
]

export default function WorkflowPortal() {
  return (
    <WorkflowProvider>
      <WorkflowPortalInner />
    </WorkflowProvider>
  )
}

function WorkflowPortalInner() {
  const [currentStep, setCurrentStep] = useState(1)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [stepStatuses, setStepStatuses] = useState<Record<number, StepStatus>>({
    1: 'active', 2: 'locked', 3: 'locked', 4: 'locked',
  })

  const handleGatePass = useCallback((stepId: number) => {
    setStepStatuses(prev => ({
      ...prev,
      [stepId]: 'completed',
      [stepId + 1]: stepId < 4 ? 'active' : prev[stepId + 1],
    }))
    if (stepId < 4) setCurrentStep(stepId + 1)
  }, [])

  const handleStepClick = useCallback((stepId: number) => {
    if (stepStatuses[stepId] !== 'locked') setCurrentStep(stepId)
  }, [stepStatuses])

  const getStatusIcon = (status: StepStatus) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-emerald-400" />
      case 'active': return <Circle className="h-4 w-4 text-blue-400 fill-blue-400/30" />
      case 'locked': return <Lock className="h-3.5 w-3.5 text-zinc-600" />
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 rounded-2xl border border-zinc-800/60 overflow-hidden flex">
      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Stepper Bar */}
        <div className="border-b border-zinc-800/60 bg-zinc-900/80 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center px-2 py-1">
            {STEPS.map((step, idx) => (
              <React.Fragment key={step.id}>
                {idx > 0 && (
                  <div className="flex-shrink-0 px-1">
                    <ChevronRight className={cn('h-4 w-4 transition-colors', stepStatuses[step.id] !== 'locked' ? 'text-zinc-500' : 'text-zinc-700')} />
                  </div>
                )}
                <button
                  onClick={() => handleStepClick(step.id)}
                  disabled={stepStatuses[step.id] === 'locked'}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all flex-1 group',
                    currentStep === step.id
                      ? `bg-gradient-to-r ${step.bgGradient} border ${step.borderColor} shadow-lg ${step.glowColor}`
                      : stepStatuses[step.id] === 'locked'
                        ? 'opacity-40 cursor-not-allowed'
                        : 'hover:bg-zinc-800/50 cursor-pointer',
                  )}
                >
                  <div className={cn(
                    'flex items-center justify-center w-8 h-8 rounded-lg transition-colors',
                    currentStep === step.id ? `bg-gradient-to-br ${step.bgGradient} ${step.borderColor} border` : 'bg-zinc-800/50'
                  )}>
                    <step.icon className={cn('h-4 w-4', currentStep === step.id ? step.color : 'text-zinc-500')} />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={cn('text-sm font-semibold tracking-tight', currentStep === step.id ? 'text-zinc-100' : 'text-zinc-400')}>
                        {step.title}
                      </span>
                      {getStatusIcon(stepStatuses[step.id])}
                    </div>
                    <span className="text-[11px] text-zinc-500 block truncate">{step.subtitle}</span>
                  </div>
                </button>
              </React.Fragment>
            ))}
            {/* Sidebar Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex-shrink-0 ml-2 p-2 rounded-lg hover:bg-zinc-800/50 text-zinc-500 hover:text-zinc-300 transition-colors"
              title={sidebarOpen ? '收起看板' : '展开看板'}
            >
              {sidebarOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          {currentStep === 1 && <StepPrdReview status={stepStatuses[1]} onGatePass={() => handleGatePass(1)} />}
          {currentStep === 2 && <StepMeetingReview status={stepStatuses[2]} onGatePass={() => handleGatePass(2)} />}
          {currentStep === 3 && <StepTechnicalDesign status={stepStatuses[3]} onGatePass={() => handleGatePass(3)} />}
          {currentStep === 4 && <StepCodingQA status={stepStatuses[4]} onGatePass={() => handleGatePass(4)} />}
        </div>
      </div>

      {/* TD Readiness Sidebar */}
      {sidebarOpen && (
        <TDReadinessSidebar currentStep={currentStep} stepStatuses={stepStatuses} />
      )}
    </div>
  )
}

function downloadSnapshot(snapshot: StepSnapshot) {
  const json = JSON.stringify(snapshot, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `step-${snapshot.stepId}-${snapshot.stepName}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function TDReadinessSidebar({ currentStep, stepStatuses }: { currentStep: number; stepStatuses: Record<number, StepStatus> }) {
  const { issues, tdRisks, phases, selectedPhase, p0Open, p0Closed, p1Open, p1Closed, allP0Closed, tdReady, responsibilitiesConfirmed, stepSnapshots } = useWorkflow()

  const currentPhase = phases.find(p => p.id === selectedPhase)
  const completedSteps = Object.values(stepStatuses).filter(s => s === 'completed').length

  return (
    <div className="w-72 border-l border-zinc-800/60 bg-zinc-900/50 flex-shrink-0 overflow-y-auto">
      <div className="p-4 space-y-4">
        {/* Progress */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">整体进度</span>
          </div>
          <div className="flex gap-1.5 mb-2">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                stepStatuses[s] === 'completed' ? 'bg-emerald-500' :
                stepStatuses[s] === 'active' ? 'bg-blue-500/60' : 'bg-zinc-800'
              )} />
            ))}
          </div>
          <p className="text-[11px] text-zinc-500">{completedSteps}/4 步骤完成</p>
        </div>

        {/* Phase Scope */}
        {currentPhase && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-800/30 p-3">
            <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">分析范围</div>
            <div className="text-sm font-medium text-zinc-200 mb-1">{currentPhase.name}</div>
            <div className="flex flex-wrap gap-1">
              {currentPhase.regions.map(r => (
                <span key={r} className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 font-medium">@{r}</span>
              ))}
              {currentPhase.products.map(p => (
                <span key={p} className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-400 font-medium">{p}</span>
              ))}
            </div>
          </div>
        )}

        {/* TD Readiness Dashboard */}
        <div className={cn(
          'rounded-lg border p-3',
          tdReady ? 'border-emerald-500/30 bg-emerald-500/5' :
          allP0Closed ? 'border-amber-500/20 bg-amber-500/5' :
          'border-red-500/20 bg-red-500/5'
        )}>
          <div className="flex items-center gap-2 mb-3">
            {tdReady ? (
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-red-400" />
            )}
            <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">TD 准入状态</span>
          </div>

          {/* P0 Status */}
          <div className="space-y-2 mb-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-400">P0 问题</span>
              <div className="flex items-center gap-1.5">
                {p0Open > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 font-bold">{p0Open} 未关闭</span>
                )}
                {p0Closed > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">{p0Closed} 已关闭</span>
                )}
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-500', allP0Closed ? 'bg-emerald-500' : 'bg-red-500')}
                style={{ width: `${(p0Closed / Math.max(p0Open + p0Closed, 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* P1 Status */}
          <div className="space-y-2 mb-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-400">P1 / TD Risk</span>
              <div className="flex items-center gap-1.5">
                {p1Open > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold">{p1Open} 未关闭</span>
                )}
                {p1Closed > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">{p1Closed} 已关闭</span>
                )}
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-500"
                style={{ width: `${(p1Closed / Math.max(p1Open + p1Closed, 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Gate Checklist */}
          <div className="space-y-1.5 pt-2 border-t border-zinc-700/30">
            <GateItem label="P0 问题全部关闭" checked={allP0Closed} />
            <GateItem label="职责范围已确认" checked={responsibilitiesConfirmed} />
            <GateItem label="可进入 TD 阶段" checked={tdReady} highlight />
          </div>
        </div>

        {/* Issue List Preview */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">未关闭问题</span>
          </div>
          <div className="space-y-1.5 max-h-60 overflow-y-auto">
            {issues.filter(i => i.status !== 'closed').map(issue => (
              <div key={issue.id} className="rounded-lg bg-zinc-800/30 p-2 hover:bg-zinc-800/50 transition-colors">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className={cn(
                    'text-[9px] px-1 py-0.5 rounded font-bold',
                    issue.priority === 'P0' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
                  )}>
                    {issue.priority}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500">{issue.id}</span>
                </div>
                <p className="text-[11px] text-zinc-400 line-clamp-2">{issue.desc}</p>
              </div>
            ))}
            {issues.filter(i => i.status !== 'closed').length === 0 && (
              <p className="text-[11px] text-zinc-600 text-center py-3">所有问题已关闭</p>
            )}
          </div>
        </div>

        {/* Step Snapshots */}
        {Object.keys(stepSnapshots).length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileJson className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">状态快照</span>
            </div>
            <div className="space-y-1.5">
              {Object.values(stepSnapshots)
                .sort((a, b) => a.stepId - b.stepId)
                .map(snap => {
                  const stepNames: Record<number, string> = { 1: 'PRD 评审', 2: '评审会议', 3: '技术设计' }
                  return (
                    <div key={snap.stepId} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-800/30 hover:bg-zinc-800/50 transition-colors group">
                      <CheckCircle2 className="h-3 w-3 text-emerald-400/60 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] text-zinc-300 block truncate">{stepNames[snap.stepId] || `Step ${snap.stepId}`}</span>
                        <span className="text-[9px] text-zinc-600 font-mono">{new Date(snap.completedAt).toLocaleTimeString()}</span>
                      </div>
                      <button
                        onClick={() => downloadSnapshot(snap)}
                        title="下载快照"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-zinc-700 transition-all flex-shrink-0"
                      >
                        <Download className="h-3 w-3 text-blue-400" />
                      </button>
                    </div>
                  )
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function GateItem({ label, checked, highlight }: { label: string; checked: boolean; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn(
        'h-3.5 w-3.5 rounded-full border flex items-center justify-center transition-colors',
        checked
          ? highlight ? 'border-emerald-400 bg-emerald-500/20' : 'border-emerald-500/50 bg-emerald-500/10'
          : 'border-zinc-700 bg-zinc-800/50'
      )}>
        {checked && <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />}
      </div>
      <span className={cn(
        'text-[11px]',
        checked ? (highlight ? 'text-emerald-400 font-semibold' : 'text-zinc-300') : 'text-zinc-500'
      )}>
        {label}
      </span>
    </div>
  )
}
