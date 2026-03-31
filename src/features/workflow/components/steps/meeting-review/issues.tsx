'use client'

import React, { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  AlertOctagon,
  CheckCircle2,
  Plus,
  XCircle,
} from 'lucide-react'
import { useWorkflow, type TrackedIssue } from '@/features/workflow/model/WorkflowContext'

interface AddIssueFormProps {
  showAddForm: boolean
  newIssueText: string
  newIssuePriority: 'P0' | 'P1'
  onTextChange: (value: string) => void
  onPriorityChange: (value: 'P0' | 'P1') => void
  onAdd: () => void
}

export function AddIssueForm({
  showAddForm,
  newIssueText,
  newIssuePriority,
  onTextChange,
  onPriorityChange,
  onAdd,
}: AddIssueFormProps) {
  if (!showAddForm) return null

  return (
    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex gap-3 items-end animate-in fade-in duration-200">
      <div className="flex-1">
        <label className="text-[11px] text-zinc-400 mb-1 block">问题描述</label>
        <input
          type="text"
          value={newIssueText}
          onChange={(event) => onTextChange(event.target.value)}
          placeholder="输入新问题..."
          className="w-full h-9 rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          onKeyDown={(event) => event.key === 'Enter' && onAdd()}
        />
      </div>
      <div>
        <label className="text-[11px] text-zinc-400 mb-1 block">优先级</label>
        <div className="flex gap-1">
          {(['P0', 'P1'] as const).map(priority => (
            <button
              key={priority}
              onClick={() => onPriorityChange(priority)}
              className={cn(
                'px-3 h-9 rounded-lg text-xs font-bold transition-colors',
                newIssuePriority === priority
                  ? (priority === 'P0'
                    ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30')
                  : 'bg-zinc-800 text-zinc-500'
              )}
            >
              {priority}
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={onAdd}
        disabled={!newIssueText.trim()}
        className="px-4 h-9 rounded-lg text-sm font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-all"
      >
        添加
      </button>
    </div>
  )
}

export function IssueCard({ issue }: { issue: TrackedIssue }) {
  const { updateIssue } = useWorkflow()
  const [editing, setEditing] = useState(false)
  const [resolution, setResolution] = useState('')

  const handleClose = () => {
    if (!resolution.trim()) return
    updateIssue(issue.id, { status: 'closed', resolution, resolvedAt: new Date().toISOString(), resolvedBy: 'DEV 手工补充' })
    setEditing(false)
  }

  return (
    <div className={cn(
      'rounded-xl border p-4 transition-all group',
      issue.status === 'closed' ? 'border-zinc-800/50 bg-zinc-900/30' :
      issue.priority === 'P0' ? 'border-red-500/20 bg-red-500/5 hover:border-red-500/30' :
      'border-amber-500/15 bg-amber-500/5 hover:border-amber-500/25'
    )}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => {
            if (issue.status === 'closed') {
              updateIssue(issue.id, { status: 'open', resolution: undefined })
            } else {
              setEditing(true)
            }
          }}
          className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
        >
          {issue.status === 'closed' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          ) : (
            <div className="h-5 w-5 rounded-full border-2 border-zinc-600 hover:border-amber-400 transition-colors" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono text-zinc-500">{issue.id}</span>
            <span className={cn(
              'text-[10px] px-1.5 py-0.5 rounded font-bold',
              issue.priority === 'P0' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
            )}>{issue.priority}</span>
            <span className={cn(
              'text-[10px] px-1.5 py-0.5 rounded font-medium',
              issue.source === 'prd' ? 'bg-blue-500/10 text-blue-400' :
              issue.source === 'meeting' ? 'bg-emerald-500/10 text-emerald-400' :
              issue.source === 'code-scan' ? 'bg-violet-500/10 text-violet-400' :
              'bg-zinc-700 text-zinc-400'
            )}>
              {issue.source === 'prd' ? 'PRD' : issue.source === 'meeting' ? '会议' : issue.source === 'code-scan' ? '代码扫描' : '手工'}
            </span>
            <span className="text-[10px] text-zinc-600">§{issue.section}</span>
            {issue.priority === 'P1' && issue.status === 'open' && (
              <span className="flex items-center gap-1 text-[10px] text-amber-500/70"><AlertOctagon className="h-2.5 w-2.5" />TD Risk</span>
            )}
          </div>
          <p className={cn('text-sm transition-colors', issue.status === 'closed' ? 'text-zinc-500 line-through' : 'text-zinc-300')}>{issue.desc}</p>
          {issue.resolution && (
            <p className="text-xs text-emerald-400/70 mt-1.5 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />{issue.resolution}
              {issue.resolvedBy && <span className="text-zinc-600 ml-1">（{issue.resolvedBy}）</span>}
            </p>
          )}
        </div>
        <span className="text-[10px] text-zinc-600 flex-shrink-0">[{issue.owner}]</span>
      </div>
      {editing && (
        <div className="mt-3 ml-8 flex gap-2 animate-in fade-in duration-200">
          <input
            type="text"
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="输入结论以关闭..."
            className="flex-1 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            autoFocus
            onKeyDown={(event) => event.key === 'Enter' && handleClose()}
          />
          <button onClick={handleClose} disabled={!resolution.trim()} className="px-3 h-8 rounded-lg text-xs font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-all">关闭</button>
          <button onClick={() => setEditing(false)} className="px-3 h-8 rounded-lg text-xs text-zinc-400 hover:bg-zinc-800 transition-all">取消</button>
        </div>
      )}
    </div>
  )
}

export function EmptyIssuesState() {
  return (
    <p className="text-sm text-zinc-600 text-center py-8">无匹配问题</p>
  )
}

export function AddIssueButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 hover:bg-emerald-500/10 transition-colors"
    >
      <Plus className="h-3.5 w-3.5" />
      手动补充
    </button>
  )
}
