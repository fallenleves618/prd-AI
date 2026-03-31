'use client'

import React from 'react'
import { cn } from '@/shared/lib/utils'
import { CheckCircle2, Sparkles } from 'lucide-react'
import { SIGNAL_TYPE_CONFIG } from './data'
import type { ExtractedSignal } from './types'

interface ExtractedSignalsPanelProps {
  extractedSignals: ExtractedSignal[]
  appliedSignals: Set<number>
  onApply: (index: number) => void
  onApplyAll: () => void
}

export function ExtractedSignalsPanel({
  extractedSignals,
  appliedSignals,
  onApply,
  onApplyAll,
}: ExtractedSignalsPanelProps) {
  if (extractedSignals.length === 0) return null

  return (
    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-bold text-emerald-300">AI 提取到的关键信号</h3>
        <span className="text-[10px] text-zinc-500 ml-auto">{extractedSignals.length} 条信号</span>
        {appliedSignals.size < extractedSignals.length && (
          <button onClick={onApplyAll} className="text-[10px] px-2 py-1 rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors font-medium">
            全部应用
          </button>
        )}
      </div>
      <div className="space-y-2">
        {extractedSignals.map((signal, index) => {
          const config = SIGNAL_TYPE_CONFIG[signal.type]
          const applied = appliedSignals.has(index)

          return (
            <div key={index} className={cn(
              'rounded-lg border p-3 transition-all',
              applied ? 'border-zinc-800/50 bg-zinc-900/30 opacity-60' : config.bg
            )}>
              <div className="flex items-start gap-3">
                <config.icon className={cn('h-4 w-4 mt-0.5 flex-shrink-0', applied ? 'text-zinc-600' : config.color)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn('text-[10px] px-1.5 py-0.5 rounded font-medium', applied ? 'bg-zinc-800 text-zinc-500' : config.bg.replace('/10', '/15'))}>{config.label}</span>
                    <span className="text-[10px] text-zinc-500">来源: {signal.source}</span>
                    <span className="text-[10px] text-zinc-600">→ §{signal.targetSection}</span>
                    {signal.issueId && <span className="text-[10px] font-mono text-zinc-500">{signal.issueId}</span>}
                  </div>
                  <p className={cn('text-sm', applied ? 'text-zinc-500 line-through' : 'text-zinc-300')}>{signal.content}</p>
                </div>
                {!applied && (
                  <button
                    onClick={() => onApply(index)}
                    className="flex-shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 transition-all"
                  >
                    应用
                  </button>
                )}
                {applied && (
                  <span className="flex-shrink-0 text-[10px] text-emerald-400/60 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />已应用
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
