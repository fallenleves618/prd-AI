'use client'

import React from 'react'
import { cn } from '@/shared/lib/utils'
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Diff,
  Eye,
  FileCode,
  Link2,
  Loader2,
  Monitor,
  Pencil,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TestTube,
  XCircle,
} from 'lucide-react'
import { MOCK_DESIGN_PLAN, MOCK_DIFF, MOCK_QA_RESULTS } from './data'
import type {
  CodingPhase,
  CodingPhaseOption,
  CodingTask,
  QAResultItem,
} from './types'

interface TaskSelectorProps {
  tasks: CodingTask[]
  activeTaskIdx: number
  taskStatuses: Record<string, string>
  onSelect: (index: number) => void
}

export function TaskSelector({
  tasks,
  activeTaskIdx,
  taskStatuses,
  onSelect,
}: TaskSelectorProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-center gap-2 mb-3">
        <FileCode className="h-4 w-4 text-violet-400" />
        <h3 className="text-sm font-semibold text-zinc-200">当前任务</h3>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tasks.map((task, index) => (
          <button
            key={task.id}
            onClick={() => onSelect(index)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
              index === activeTaskIdx
                ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                : taskStatuses[task.id] === 'done'
                  ? 'bg-emerald-500/10 text-emerald-400/70 border border-emerald-500/20'
                  : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-400'
            )}
          >
            {taskStatuses[task.id] === 'done' ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <span className="text-[10px] font-mono">{task.id}</span>
            )}
            {task.title}
          </button>
        ))}
      </div>
    </div>
  )
}

interface PhaseStepperProps {
  phases: CodingPhaseOption[]
  activePhase: CodingPhase
  phaseIndex: number
  onSelect: (phase: CodingPhase) => void
}

export function PhaseStepper({
  phases,
  activePhase,
  phaseIndex,
  onSelect,
}: PhaseStepperProps) {
  return (
    <div className="flex items-center gap-1 px-1">
      {phases.map((phase, index) => (
        <React.Fragment key={phase.id}>
          {index > 0 && (
            <div className={cn('h-px w-4 flex-shrink-0', index <= phaseIndex ? 'bg-violet-500/50' : 'bg-zinc-700')} />
          )}
          <button
            onClick={() => onSelect(phase.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              activePhase === phase.id
                ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                : index < phaseIndex
                  ? 'text-zinc-400 hover:bg-zinc-800/50'
                  : 'text-zinc-600'
            )}
          >
            <phase.icon className="h-3.5 w-3.5" />
            {phase.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  )
}

interface DesignPhaseViewProps {
  currentTaskTitle: string
  designGenerated: boolean
  designConfirmed: boolean
  supplementNotes: string
  onSupplementNotesChange: (value: string) => void
  onGenerateDesign: () => void
  onConfirmDesign: () => void
}

export function DesignPhaseView({
  currentTaskTitle,
  designGenerated,
  designConfirmed,
  supplementNotes,
  onSupplementNotesChange,
  onGenerateDesign,
  onConfirmDesign,
}: DesignPhaseViewProps) {
  if (!designGenerated) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
        <Sparkles className="h-10 w-10 text-violet-400/50 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-zinc-200 mb-2">Phase 1: 生成修改方案</h3>
        <p className="text-xs text-zinc-500 mb-5">AI 将为 <span className="text-violet-400">{currentTaskTitle}</span> 生成具体修改方案</p>
        <button
          onClick={onGenerateDesign}
          className="px-5 h-10 rounded-lg text-sm font-medium bg-violet-500/90 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/20 transition-all inline-flex items-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          生成方案
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Eye className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-zinc-200">AI 修改方案</h3>
        </div>
        <div className="rounded-lg bg-zinc-800/50 p-4 font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto">
          {MOCK_DESIGN_PLAN}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Pencil className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-zinc-200">工程师补充（可选）</h3>
        </div>
        <textarea
          value={supplementNotes}
          onChange={(event) => onSupplementNotesChange(event.target.value)}
          rows={3}
          placeholder="如有需要补充或修改的要点，请在此输入..."
          className="w-full rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-4 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-all resize-none"
        />
      </div>

      <button
        onClick={onConfirmDesign}
        disabled={designConfirmed}
        className={cn(
          'w-full py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2',
          designConfirmed
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-violet-500 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/25'
        )}
      >
        {designConfirmed ? (
          <><CheckCircle2 className="h-4 w-4" />方案已确认</>
        ) : (
          <><CheckCircle2 className="h-4 w-4" />确认方案，生成 Diff</>
        )}
      </button>
    </div>
  )
}

interface DiffPhaseViewProps {
  diffGenerated: boolean
  diffApproved: boolean
  diffRejected: boolean
  onGenerateDiff: () => void
  onRejectDiff: () => void
  onApproveDiff: () => void
}

export function DiffPhaseView({
  diffGenerated,
  diffApproved,
  diffRejected,
  onGenerateDiff,
  onRejectDiff,
  onApproveDiff,
}: DiffPhaseViewProps) {
  if (!diffGenerated) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
        <Diff className="h-10 w-10 text-violet-400/50 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-zinc-200 mb-2">Phase 2A: Diff Preview</h3>
        <p className="text-xs text-zinc-500 mb-5">AI 生成代码 Diff，由工程师在 Portal 上 Review</p>
        <button
          onClick={onGenerateDiff}
          className="px-5 h-10 rounded-lg text-sm font-medium bg-violet-500/90 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/20 transition-all inline-flex items-center gap-2"
        >
          <Code2 className="h-4 w-4" />
          生成 Diff
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {diffRejected && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex items-center gap-3 animate-in fade-in duration-300">
          <RotateCcw className="h-5 w-5 text-red-400 animate-spin" />
          <span className="text-sm text-red-300">正在根据反馈重新生成 Diff...</span>
        </div>
      )}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-zinc-800 bg-zinc-800/30">
          <Diff className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-zinc-200">Diff Viewer</h3>
          <span className="text-[10px] text-zinc-500 ml-auto">只读预览 · 不会写入文件</span>
        </div>
        <div className="p-0 overflow-x-auto">
          <pre className="text-xs font-mono leading-relaxed p-4">
            {MOCK_DIFF.split('\n').map((line, index) => (
              <div
                key={index}
                className={cn(
                  'px-3 py-0.5',
                  line.startsWith('+++') || line.startsWith('---') ? 'text-zinc-400 font-bold' :
                  line.startsWith('@@') ? 'text-cyan-400 bg-cyan-500/5' :
                  line.startsWith('+') ? 'text-emerald-400 bg-emerald-500/8' :
                  line.startsWith('-') ? 'text-red-400 bg-red-500/8' :
                  'text-zinc-500'
                )}
              >
                {line}
              </div>
            ))}
          </pre>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onRejectDiff}
          className="flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
        >
          <XCircle className="h-4 w-4" />
          Reject · 重新生成
        </button>
        <button
          onClick={onApproveDiff}
          disabled={diffApproved}
          className={cn(
            'flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2',
            diffApproved
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25'
          )}
        >
          {diffApproved ? (
            <><CheckCircle2 className="h-4 w-4" />已批准</>
          ) : (
            <><CheckCircle2 className="h-4 w-4" />Approve · 批准写入</>
          )}
        </button>
      </div>
    </div>
  )
}

interface CodingPhaseViewProps {
  codeWritten: boolean
  isWriting: boolean
  onWriteCode: () => void
}

export function CodingPhaseView({
  codeWritten,
  isWriting,
  onWriteCode,
}: CodingPhaseViewProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Code2 className="h-4 w-4 text-violet-400" />
        <h3 className="text-sm font-semibold text-zinc-200">Phase 2B: 代码写入</h3>
      </div>

      {!codeWritten && !isWriting && (
        <div className="text-center py-6">
          <Monitor className="h-10 w-10 text-violet-400/50 mx-auto mb-3" />
          <p className="text-sm text-zinc-400 mb-4">
            Diff 已批准，点击下方按钮将代码写入 Workspace
          </p>
          <div className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/30 mb-4 text-left">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">写入目标</p>
            <code className="text-xs text-blue-300 font-mono">src/pages/orders/CreateOrder.tsx</code>
          </div>
          <button
            onClick={onWriteCode}
            className="px-6 h-11 rounded-lg text-sm font-medium bg-violet-500/90 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/20 transition-all inline-flex items-center gap-2"
          >
            <Play className="h-4 w-4" />
            执行写入（MCP）
          </button>
        </div>
      )}

      {isWriting && (
        <div className="py-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Loader2 className="h-6 w-6 text-violet-400 animate-spin" />
              <div className="absolute inset-0 rounded-full bg-violet-400/20 animate-ping" />
            </div>
            <span className="text-sm font-medium text-violet-300">正在通过 MCP 写入文件...</span>
          </div>
          <div className="space-y-2 max-w-xs mx-auto">
            {['连接本地 Agent...', '应用 Diff 到目标文件...', '验证写入结果...'].map((step, index) => (
              <div key={index} className="flex items-center gap-2 text-xs text-zinc-500 animate-pulse" style={{ animationDelay: `${index * 500}ms` }}>
                <div className="h-1 w-1 rounded-full bg-violet-500/50" />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {codeWritten && (
        <div className="py-4 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
          <p className="text-sm font-medium text-emerald-300 mb-1">代码写入完成</p>
          <p className="text-xs text-zinc-500">文件已成功写入 Workspace，即将进入 QA 验证</p>
        </div>
      )}
    </div>
  )
}

interface QAReviewPhaseViewProps {
  qaUrl: string
  qaRunning: boolean
  qaComplete: boolean
  taskDone: boolean
  failCount: number
  passCount: number
  onQaUrlChange: (value: string) => void
  onRunQA: () => void
  onRollback: () => void
  onTaskDone: () => void
}

export function QAReviewPhaseView({
  qaUrl,
  qaRunning,
  qaComplete,
  taskDone,
  failCount,
  passCount,
  onQaUrlChange,
  onRunQA,
  onRollback,
  onTaskDone,
}: QAReviewPhaseViewProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Link2 className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-zinc-200">QA 用例地址</h3>
        </div>
        <div className="flex gap-3">
          <input
            type="url"
            value={qaUrl}
            onChange={(event) => onQaUrlChange(event.target.value)}
            placeholder="https://qa-portal.example.com/suite/order-create"
            className="flex-1 h-10 rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-4 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-500/30 transition-all"
          />
          <button
            onClick={onRunQA}
            disabled={!qaUrl.trim() || qaRunning}
            className={cn(
              'px-5 h-10 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
              !qaUrl.trim() || qaRunning
                ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                : 'bg-violet-500/90 text-white hover:bg-violet-400 shadow-lg shadow-violet-500/20'
            )}
          >
            {qaRunning ? (
              <><Loader2 className="h-4 w-4 animate-spin" />执行中...</>
            ) : (
              <><TestTube className="h-4 w-4" />执行 QA</>
            )}
          </button>
        </div>
      </div>

      {qaRunning && (
        <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <Loader2 className="h-5 w-5 text-violet-400 animate-spin" />
              <div className="absolute inset-0 rounded-full bg-violet-400/20 animate-ping" />
            </div>
            <span className="text-sm font-medium text-violet-300">AI 正在逐条执行 QA 用例并对比代码...</span>
          </div>
        </div>
      )}

      {qaComplete && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-4 px-1">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span className="text-xs text-zinc-400">Pass: {passCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-400" />
              <span className="text-xs text-zinc-400">Fail: {failCount}</span>
            </div>
            <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all"
                style={{ width: `${(passCount / MOCK_QA_RESULTS.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-zinc-400">
              {Math.round((passCount / MOCK_QA_RESULTS.length) * 100)}%
            </span>
          </div>

          <div className="space-y-2">
            {MOCK_QA_RESULTS.map(result => (
              <QAResultCard key={result.id} result={result} />
            ))}
          </div>

          <div className="rounded-xl border-2 border-dashed border-violet-500/30 bg-violet-500/5 p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="h-5 w-5 text-violet-400" />
              <h3 className="text-sm font-bold text-violet-300">工程师决策</h3>
            </div>

            {failCount > 0 && !taskDone && (
              <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/15 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-300">
                  存在 {failCount} 个失败用例，请评估后决定是否标记任务完成或回滚重做。
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={onRollback}
                className="flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
              >
                <RotateCcw className="h-4 w-4" />
                回滚重做
              </button>
              <button
                onClick={onTaskDone}
                disabled={taskDone}
                className={cn(
                  'flex-1 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2',
                  taskDone
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25'
                )}
              >
                {taskDone ? (
                  <><CheckCircle2 className="h-4 w-4" />Task Done</>
                ) : (
                  <><CheckCircle2 className="h-4 w-4" />标记 Task Done</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function QAResultCard({ result }: { result: QAResultItem }) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-all',
        result.status === 'pass'
          ? 'border-emerald-500/15 bg-emerald-500/5'
          : 'border-red-500/20 bg-red-500/5'
      )}
    >
      <div className="flex items-start gap-3">
        {result.status === 'pass' ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 flex-shrink-0" />
        ) : (
          <XCircle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono text-zinc-500">{result.id}</span>
            <span className="text-sm font-medium text-zinc-200">{result.name}</span>
          </div>
          <p className="text-xs text-zinc-500">{result.detail}</p>
        </div>
        <span className={cn(
          'text-[10px] px-2 py-0.5 rounded font-bold uppercase',
          result.status === 'pass' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
        )}>
          {result.status}
        </span>
      </div>
    </div>
  )
}
