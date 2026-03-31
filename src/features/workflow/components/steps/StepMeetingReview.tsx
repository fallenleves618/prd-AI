'use client'

import React, { useRef, useState } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  AlertOctagon,
  Bot,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { useWorkflow, type StepSnapshot } from '../../model/WorkflowContext'
import {
  INPUT_MODE_OPTIONS,
  MOCK_EXTRACTED_SIGNALS,
} from './meeting-review/data'
import {
  InputModeToggle,
  ManualInput,
  MeetingTextInput,
  UploadInput,
} from './meeting-review/inputs'
import {
  AddIssueButton,
  AddIssueForm,
  EmptyIssuesState,
  IssueCard,
} from './meeting-review/issues'
import { ExtractedSignalsPanel } from './meeting-review/signals'
import type {
  ExtractedSignal,
  MeetingFilterPriority,
  MeetingFilterStatus,
  MeetingInputMode,
  UploadedFileItem,
} from './meeting-review/types'
import {
  downloadSnapshot,
  formatFileSize,
} from './meeting-review/utils'

interface Props {
  status: string
  onGatePass: () => void
}

export default function StepMeetingReview({ status, onGatePass }: Props) {
  const { issues, updateIssue, addIssue, p0Open, allP0Closed, saveStepSnapshot, stepSnapshots } = useWorkflow()

  const [meetingText, setMeetingText] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [matched, setMatched] = useState(false)
  const [extractedSignals, setExtractedSignals] = useState<ExtractedSignal[]>([])
  const [appliedSignals, setAppliedSignals] = useState<Set<number>>(new Set())
  const [filterPriority, setFilterPriority] = useState<MeetingFilterPriority>('all')
  const [filterStatus, setFilterStatus] = useState<MeetingFilterStatus>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newIssueText, setNewIssueText] = useState('')
  const [newIssuePriority, setNewIssuePriority] = useState<'P0' | 'P1'>('P1')
  const [gateConfirmed, setGateConfirmed] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [inputMode, setInputMode] = useState<MeetingInputMode>('meeting')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return

    const newFiles = Array.from(files).map(file => ({
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type || 'unknown',
    }))
    setUploadedFiles(prev => [...prev, ...newFiles])
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, fileIndex) => fileIndex !== index))
  }

  const hasInput = inputMode === 'meeting'
    ? meetingText.trim()
    : inputMode === 'manual'
      ? manualInput.trim()
      : uploadedFiles.length > 0

  const handleMatch = () => {
    if (!hasInput) return

    setIsMatching(true)
    setTimeout(() => {
      setIsMatching(false)
      setMatched(true)
      setExtractedSignals(MOCK_EXTRACTED_SIGNALS)
    }, 2000)
  }

  const applySignal = (index: number) => {
    const signal = extractedSignals[index]
    setAppliedSignals(prev => new Set([...prev, index]))

    if (signal.type === 'confirm' && signal.issueId) {
      updateIssue(signal.issueId, {
        status: 'closed',
        resolution: signal.content,
        resolvedAt: new Date().toISOString(),
        resolvedBy: `${signal.source} 评审会议确认`,
      })
    } else if (signal.type === 'new-issue') {
      const id = `4.2-Q${issues.length + 1}`
      addIssue({
        id,
        desc: signal.content,
        priority: 'P1',
        status: 'open',
        source: 'meeting',
        section: signal.targetSection,
        owner: signal.source,
      })
    }
  }

  const applyAllSignals = () => {
    extractedSignals.forEach((_, index) => {
      if (!appliedSignals.has(index)) applySignal(index)
    })
  }

  const addManualIssue = () => {
    if (!newIssueText.trim()) return

    const id = `4.2-Q${issues.length + 1}`
    addIssue({
      id,
      desc: newIssueText,
      priority: newIssuePriority,
      status: 'open',
      source: 'manual',
      section: '4.2',
      owner: 'DEV 手工补充',
    })
    setNewIssueText('')
    setShowAddForm(false)
  }

  const handleGateConfirm = () => {
    setGateConfirmed(true)

    const snapshot: StepSnapshot = {
      stepId: 2,
      stepName: 'meeting-review',
      completedAt: new Date().toISOString(),
      data: {
        inputMode,
        meetingText: inputMode === 'meeting' ? meetingText : undefined,
        manualInput: inputMode === 'manual' ? manualInput : undefined,
        uploadedFiles: inputMode === 'upload' ? uploadedFiles : undefined,
        extractedSignals,
        appliedSignals: Array.from(appliedSignals),
        issues: issues.map(issue => ({ ...issue })),
        p0AllClosed: allP0Closed,
        p1OpenAsRisk: issues.filter(issue => issue.priority === 'P1' && issue.status === 'open').map(issue => issue.id),
      },
    }
    saveStepSnapshot(snapshot)

    setTimeout(() => onGatePass(), 600)
  }

  const filteredIssues = issues.filter(issue => {
    if (filterPriority !== 'all' && issue.priority !== filterPriority) return false
    if (filterStatus !== 'all' && (filterStatus === 'open' ? issue.status !== 'open' : issue.status !== 'closed')) return false
    return true
  })

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <InputModeToggle
        inputMode={inputMode}
        options={INPUT_MODE_OPTIONS}
        onChange={setInputMode}
      />

      {inputMode === 'meeting' && (
        <MeetingTextInput value={meetingText} onChange={setMeetingText} />
      )}

      {inputMode === 'upload' && (
        <UploadInput
          uploadedFiles={uploadedFiles}
          isDragOver={isDragOver}
          fileInputRef={fileInputRef}
          onDragOver={() => setIsDragOver(true)}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(files) => {
            setIsDragOver(false)
            handleFileSelect(files)
          }}
          onFileSelect={handleFileSelect}
          onRemoveFile={removeFile}
        />
      )}

      {inputMode === 'manual' && (
        <ManualInput value={manualInput} onChange={setManualInput} />
      )}

      <div className="flex justify-end">
        <button
          onClick={handleMatch}
          disabled={isMatching || !hasInput}
          className={cn(
            'px-5 h-10 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
            isMatching || !hasInput
              ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              : 'bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
          )}
        >
          {isMatching ? <><Loader2 className="h-4 w-4 animate-spin" />AI 解析中...</> : <><Bot className="h-4 w-4" />AI 提取信号</>}
        </button>
      </div>

      {matched && (
        <ExtractedSignalsPanel
          extractedSignals={extractedSignals}
          appliedSignals={appliedSignals}
          onApply={applySignal}
          onApplyAll={applyAllSignals}
        />
      )}

      {matched && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1">
              <Filter className="h-3.5 w-3.5 text-zinc-500" />
              <span className="text-[11px] text-zinc-500">筛选</span>
            </div>
            {(['all', 'P0', 'P1'] as const).map(priority => (
              <button key={priority} onClick={() => setFilterPriority(priority)} className={cn(
                'text-[10px] px-2 py-1 rounded font-medium transition-colors',
                filterPriority === priority ? 'bg-zinc-700 text-zinc-200' : 'text-zinc-500 hover:bg-zinc-800'
              )}>
                {priority === 'all' ? '全部优先级' : priority}
              </button>
            ))}
            <div className="h-3 w-px bg-zinc-700" />
            {(['all', 'open', 'closed'] as const).map(state => (
              <button key={state} onClick={() => setFilterStatus(state)} className={cn(
                'text-[10px] px-2 py-1 rounded font-medium transition-colors',
                filterStatus === state ? 'bg-zinc-700 text-zinc-200' : 'text-zinc-500 hover:bg-zinc-800'
              )}>
                {state === 'all' ? '全部状态' : state === 'open' ? '未关闭' : '已关闭'}
              </button>
            ))}
            <div className="flex-1" />
            <AddIssueButton onClick={() => setShowAddForm(!showAddForm)} />
          </div>

          <AddIssueForm
            showAddForm={showAddForm}
            newIssueText={newIssueText}
            newIssuePriority={newIssuePriority}
            onTextChange={setNewIssueText}
            onPriorityChange={setNewIssuePriority}
            onAdd={addManualIssue}
          />

          <div className="space-y-2">
            {filteredIssues.map(issue => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
            {filteredIssues.length === 0 && <EmptyIssuesState />}
          </div>

          <div className={cn(
            'rounded-xl border p-5',
            allP0Closed ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'
          )}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className={cn('h-5 w-5', allP0Closed ? 'text-emerald-400' : 'text-red-400')} />
              <h3 className={cn('text-sm font-bold', allP0Closed ? 'text-emerald-300' : 'text-red-300')}>
                TD 准入状态看板
              </h3>
            </div>

            <div className="mb-4">
              <div className="text-[11px] font-semibold text-zinc-400 mb-2">P0 问题（必须全部关闭后方可进入 TD）</div>
              <div className="space-y-1">
                {issues.filter(issue => issue.priority === 'P0').map(issue => (
                  <div key={issue.id} className="flex items-center gap-2 text-xs">
                    {issue.status === 'closed' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-400 flex-shrink-0" />
                    )}
                    <span className="font-mono text-zinc-500 w-14 flex-shrink-0">{issue.id}</span>
                    <span className={cn('flex-1 truncate', issue.status === 'closed' ? 'text-zinc-500' : 'text-zinc-300')}>{issue.desc}</span>
                    {issue.status === 'closed' && <span className="text-[10px] text-emerald-400/60">✅</span>}
                    {issue.status === 'open' && <span className="text-[10px] text-red-400">❌</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <div className="text-[11px] font-semibold text-zinc-400 mb-2">P1 问题（未关闭标记为 TD Risk）</div>
              <div className="space-y-1">
                {issues.filter(issue => issue.priority === 'P1').map(issue => (
                  <div key={issue.id} className="flex items-center gap-2 text-xs">
                    {issue.status === 'closed' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <AlertOctagon className="h-3.5 w-3.5 text-amber-400 flex-shrink-0" />
                    )}
                    <span className="font-mono text-zinc-500 w-14 flex-shrink-0">{issue.id}</span>
                    <span className={cn('flex-1 truncate', issue.status === 'closed' ? 'text-zinc-500' : 'text-zinc-300')}>{issue.desc}</span>
                    {issue.status === 'closed' ? <span className="text-[10px] text-emerald-400/60">✅</span> : <span className="text-[10px] text-amber-400">⚠️ TD Risk</span>}
                  </div>
                ))}
              </div>
            </div>

            {!allP0Closed && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/15 mb-4">
                <p className="text-xs text-red-300">
                  🚨 当前仍有 {p0Open} 个 P0 问题未关闭，禁止进入 TD。请优先与 PM / UC BE 对齐。
                </p>
              </div>
            )}

            <button
              onClick={handleGateConfirm}
              disabled={!allP0Closed || gateConfirmed}
              className={cn(
                'w-full py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2',
                gateConfirmed
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : allP0Closed
                    ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/25'
                    : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              )}
            >
              {gateConfirmed ? <><CheckCircle2 className="h-4 w-4" />已确认，进入技术设计</> : <><ShieldCheck className="h-4 w-4" />P0 全部关闭，进入 TD</>}
            </button>

            {gateConfirmed && stepSnapshots[2] && (
              <div className="mt-3 flex items-center justify-between p-3 rounded-lg bg-zinc-800/40 border border-zinc-700/30 animate-in fade-in duration-300">
                <div className="flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[11px] text-zinc-400">评审会议状态快照已生成</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 font-mono">
                    step-2-meeting-review.json
                  </span>
                </div>
                <button
                  onClick={() => downloadSnapshot(stepSnapshots[2])}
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
