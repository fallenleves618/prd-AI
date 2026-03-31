'use client'

import React, { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  CheckCircle2,
  Cpu,
  Download,
  FileCode,
  ListTodo,
  Loader2,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useWorkflow, type StepSnapshot } from '../../model/WorkflowContext'
import {
  MOCK_CHANGES,
  MOCK_CHECKLIST,
  MOCK_FILES,
  MOCK_REGRESSION_MATRIX,
  TD_TABS,
} from './technical-design/data'
import type { TDTab } from './technical-design/types'
import { downloadSnapshot } from './technical-design/utils'
import {
  TDAPI,
  TDChanges,
  TDChecklist,
  TDFiles,
  TDRegression,
  TDRisks,
  TDScope,
  TDTypes,
} from './technical-design/views'

interface Props {
  status: string
  onGatePass: () => void
}

export default function StepTechnicalDesign({ status, onGatePass }: Props) {
  const {
    issues,
    allP0Closed,
    p0Open,
    p1Open,
    tdRisks,
    addTDRisk,
    setDesignNotesCompleted,
    saveStepSnapshot,
    stepSnapshots,
  } = useWorkflow()

  const [isGenerating, setIsGenerating] = useState(false)
  const [tdReady, setTdReady] = useState(false)
  const [activeTab, setActiveTab] = useState<TDTab>('scope')
  const [designNotes, setDesignNotes] = useState('')
  const [tasksGenerated, setTasksGenerated] = useState(false)
  const [gateConfirmed, setGateConfirmed] = useState(false)
  const [checklistStates, setChecklistStates] = useState<boolean[]>(MOCK_CHECKLIST.map(() => false))

  const handleGenerateTD = () => {
    setIsGenerating(true)

    const p1OpenIssues = issues.filter(issue => issue.priority === 'P1' && issue.status === 'open')
    p1OpenIssues.forEach((issue, index) => {
      addTDRisk({
        id: `TD-Risk-${index + 1}`,
        desc: issue.desc,
        affectedSection: `第 2.x 节`,
        impact: `若未确认，可能影响 ${issue.section} 相关代码方案`,
        owner: issue.owner,
        status: 'open',
      })
    })

    setTimeout(() => {
      setIsGenerating(false)
      setTdReady(true)
    }, 2500)
  }

  const handleGenerateTasks = () => {
    setTasksGenerated(true)
    setDesignNotesCompleted(true)
  }

  const handleGateConfirm = () => {
    setGateConfirmed(true)

    const snapshot: StepSnapshot = {
      stepId: 3,
      stepName: 'technical-design',
      completedAt: new Date().toISOString(),
      data: {
        designNotes,
        tasksGenerated,
        tdRisks: tdRisks.map(risk => ({ ...risk })),
        issues: issues.map(issue => ({ ...issue })),
        files: MOCK_FILES,
        changes: MOCK_CHANGES.map(change => change.file),
        regressionMatrix: MOCK_REGRESSION_MATRIX,
        checklist: MOCK_CHECKLIST.map((item, index) => ({
          ...item,
          checked: checklistStates[index],
        })),
      },
    }
    saveStepSnapshot(snapshot)

    setTimeout(() => onGatePass(), 600)
  }

  const gateReady = designNotes.trim().length > 0 && tasksGenerated

  if (!allP0Closed) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="rounded-xl border-2 border-red-500/30 bg-red-500/5 p-8 text-center">
          <ShieldAlert className="h-14 w-14 text-red-400/50 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-red-300 mb-2">TD 生成被阻止</h2>
          <p className="text-sm text-zinc-400 mb-6 max-w-md mx-auto">
            当前仍有 {p0Open} 个 P0 问题未关闭，禁止进入 TD 阶段。请返回评审会议步骤关闭所有 P0 问题。
          </p>
          <div className="rounded-lg border border-red-500/20 bg-zinc-900/60 p-4 text-left max-w-lg mx-auto mb-6">
            <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-3">未关闭的 P0 问题</div>
            <div className="space-y-2">
              {issues.filter(issue => issue.priority === 'P0' && issue.status === 'open').map(issue => (
                <div key={issue.id} className="flex items-center gap-2 text-xs">
                  <ShieldAlert className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                  <span className="font-mono text-zinc-500 w-14">{issue.id}</span>
                  <span className="text-zinc-300 flex-1 truncate">{issue.desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[11px] text-zinc-500">
            请先通过以下方式关闭 P0 问题：<br />
            1. 返回「评审会议」粘贴会议结论<br />
            2. 手工输入：「4.2-Q1 已确认：[结论]」
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {!tdReady && !isGenerating && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
          <Cpu className="h-12 w-12 text-blue-400/50 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-zinc-200 mb-2">生成 TD 文档</h3>
          <p className="text-sm text-zinc-500 mb-3 max-w-md mx-auto">
            P0 问题已全部关闭。基于 PRD 评审报告和会议决议生成标准化 TD 文档。
          </p>
          {p1Open > 0 && (
            <p className="text-xs text-amber-400/70 mb-5">
              ⚠️ {p1Open} 个 P1 问题仍未关闭，将标记为 TD Risk（不阻塞生成）
            </p>
          )}
          <button
            onClick={handleGenerateTD}
            className="px-6 h-11 rounded-lg text-sm font-medium bg-blue-500/90 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/20 transition-all inline-flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            生成 TD 文档
          </button>
        </div>
      )}

      {isGenerating && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative">
              <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />
              <div className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping" />
            </div>
            <span className="text-sm font-medium text-blue-300">正在生成 TD 文档...</span>
          </div>
          <div className="space-y-2">
            {['收集 P1 TD Risk...', '分析文件影响范围...', '生成代码改动方案...', '构建回归测试矩阵...', '输出 TD 文档...'].map((step, index) => (
              <div key={index} className="flex items-center gap-2 text-xs text-zinc-500 animate-pulse" style={{ animationDelay: `${index * 300}ms` }}>
                <div className="h-1 w-1 rounded-full bg-blue-500/50" />{step}
              </div>
            ))}
          </div>
        </div>
      )}

      {tdReady && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex gap-1 overflow-x-auto pb-1 border-b border-zinc-800">
            {TD_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium whitespace-nowrap transition-all border-b-2',
                  activeTab === tab.id
                    ? 'text-blue-300 border-blue-400 bg-blue-500/5'
                    : 'text-zinc-500 border-transparent hover:text-zinc-400 hover:bg-zinc-800/30'
                )}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
                {tab.id === 'risks' && tdRisks.filter(risk => risk.status === 'open').length > 0 && (
                  <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold">
                    {tdRisks.filter(risk => risk.status === 'open').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="min-h-[300px]">
            {activeTab === 'scope' && <TDScope />}
            {activeTab === 'files' && <TDFiles files={MOCK_FILES} />}
            {activeTab === 'changes' && <TDChanges items={MOCK_CHANGES} />}
            {activeTab === 'types' && <TDTypes />}
            {activeTab === 'api' && <TDAPI />}
            {activeTab === 'regression' && <TDRegression data={MOCK_REGRESSION_MATRIX} />}
            {activeTab === 'risks' && <TDRisks />}
            {activeTab === 'checklist' && (
              <TDChecklist
                items={MOCK_CHECKLIST}
                states={checklistStates}
                onToggle={(index) => setChecklistStates(prev => prev.map((state, itemIndex) => itemIndex === index ? !state : state))}
              />
            )}
          </div>

          <div className="rounded-xl border-2 border-blue-500/20 bg-blue-500/5 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Pencil className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-bold text-blue-300">Design Notes（必填）</h3>
            </div>
            <textarea
              value={designNotes}
              onChange={(event) => setDesignNotes(event.target.value)}
              rows={6}
              placeholder="核心业务逻辑、跨模块依赖、状态流转..."
              className="w-full rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all resize-none font-mono leading-relaxed"
            />
            {!tasksGenerated && (
              <div className="flex justify-end mt-3">
                <button
                  onClick={handleGenerateTasks}
                  disabled={!designNotes.trim()}
                  className={cn(
                    'px-5 h-10 rounded-lg text-sm font-medium transition-all inline-flex items-center gap-2',
                    designNotes.trim() ? 'bg-blue-500/90 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/20' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                  )}
                >
                  <ListTodo className="h-4 w-4" />
                  确认 Design Notes，拆分 Tasks
                </button>
              </div>
            )}
            {tasksGenerated && (
              <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-400/70">
                <CheckCircle2 className="h-3 w-3" />
                Design Notes 已确认，Coding Tasks 已生成
              </div>
            )}
          </div>

          <div className={cn(
            'rounded-xl border-2 border-dashed p-5',
            gateReady ? 'border-blue-500/30 bg-blue-500/5' : 'border-zinc-700/30 bg-zinc-900/30'
          )}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className={cn('h-5 w-5', gateReady ? 'text-blue-400' : 'text-zinc-600')} />
              <h3 className={cn('text-sm font-bold', gateReady ? 'text-blue-300' : 'text-zinc-500')}>Gate: TD 文档完成</h3>
            </div>
            <button
              onClick={handleGateConfirm}
              disabled={!gateReady || gateConfirmed}
              className={cn(
                'w-full py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2',
                gateConfirmed
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : gateReady
                    ? 'bg-blue-500 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/25'
                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              )}
            >
              {gateConfirmed ? <><CheckCircle2 className="h-4 w-4" />已确认，进入编码</> : <><ShieldCheck className="h-4 w-4" />确认 TD，进入编码阶段</>}
            </button>

            {gateConfirmed && stepSnapshots[3] && (
              <div className="mt-3 flex items-center justify-between p-3 rounded-lg bg-zinc-800/40 border border-zinc-700/30 animate-in fade-in duration-300">
                <div className="flex items-center gap-2">
                  <FileCode className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[11px] text-zinc-400">TD 状态快照已生成</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 font-mono">
                    step-3-technical-design.json
                  </span>
                </div>
                <button
                  onClick={() => downloadSnapshot(stepSnapshots[3])}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-blue-400 hover:bg-blue-500/10 transition-colors"
                >
                  <Download className="h-3 w-3" />
                  下载
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
