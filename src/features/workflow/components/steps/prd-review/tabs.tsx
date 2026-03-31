'use client'

import React, { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FolderTree,
  Globe,
  HelpCircle,
  Plug,
  Tag,
  TestTube,
  Users,
} from 'lucide-react'
import { useWorkflow } from '@/features/workflow/model/WorkflowContext'
import type {
  ResponsibilityRow,
  FEChangeMap,
  ApiChangeItem,
  RegressionItem,
  PhaseItem,
} from '@/shared/types/prd-review'

export function GateCheck({ label, checked }: { label: string; checked: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {checked ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <div className="h-3.5 w-3.5 rounded-full border-2 border-zinc-600" />}
      <span className={cn('text-xs', checked ? 'text-zinc-300' : 'text-zinc-500')}>{label}</span>
    </div>
  )
}

export function TabScope({ phases, selectedPhase }: { phases: PhaseItem[]; selectedPhase: string | null }) {
  const phase = phases.find(p => p.id === selectedPhase)

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
        <Globe className="h-4 w-4 text-amber-400" />本次变动范围速览
      </h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <tbody>
            {[
              ['当前 Phase', phase ? `${phase.name}（其他 Phase 已上线/待排期，不在本次范围）` : 'TBD'],
              ['地区', phase?.regions.map(r => `@${r}`).join(' / ') || 'TBD'],
              ['产品线', phase?.products.join(' / ') || 'TBD'],
            ].map(([label, value], index) => (
              <tr key={index} className={cn('border-t border-zinc-800/50 first:border-0', index % 2 === 0 && 'bg-zinc-800/20')}>
                <td className="px-4 py-2.5 text-zinc-400 font-medium text-xs w-36">{label}</td>
                <td className="px-4 py-2.5 text-zinc-200 text-xs">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10">
        <p className="text-[11px] text-amber-400/70">范围说明：已完成的 Phase 不纳入本次改动分析。若发现已上线地区的代码缺口，应单独标注，不计入本次工作量。</p>
      </div>
    </div>
  )
}

export function TabResponsibilities({ data }: { data: ResponsibilityRow[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
        <Users className="h-4 w-4 text-amber-400" />职责归属总览
      </h3>
      {data.length === 0 ? (
        <p className="text-xs text-zinc-500">AI 未返回职责归属数据。</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-800/60">
                {['功能模块', 'UC FE 负责', 'UC BE 负责', '他方负责', '他方团队'].map(header => (
                  <th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                  <td className="px-3 py-2.5 text-zinc-200 font-medium text-xs">{row.module}</td>
                  <td className="px-3 py-2.5 text-xs text-blue-300">{row.ucFe}</td>
                  <td className="px-3 py-2.5 text-xs text-emerald-300">{row.ucBe}</td>
                  <td className="px-3 py-2.5 text-xs text-zinc-400">{row.other}</td>
                  <td className="px-3 py-2.5 text-xs text-violet-300">{row.otherTeam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function TabFEChanges({ data }: { data: FEChangeMap }) {
  const repos = Object.entries(data)
  const [expandedRepo, setExpandedRepo] = useState<string | null>(repos[0]?.[0] ?? null)

  return (
    <div className="space-y-3">
      {repos.length === 0 && (
        <p className="text-xs text-zinc-500 p-5">AI 未返回 FE 改动数据。</p>
      )}
      {repos.map(([repo, files]) => (
        <div key={repo} className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden">
          <button onClick={() => setExpandedRepo(expandedRepo === repo ? null : repo)} className="w-full flex items-center gap-3 px-5 py-3 hover:bg-zinc-800/30 transition-colors">
            <FolderTree className="h-4 w-4 text-blue-400" />
            <span className="text-sm font-semibold text-zinc-200">{repo}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 font-bold">{files.length}</span>
            <Tag className="h-3 w-3 text-zinc-600 ml-1" />
            <div className="ml-auto">
              {expandedRepo === repo ? <ChevronDown className="h-4 w-4 text-zinc-500" /> : <ChevronRight className="h-4 w-4 text-zinc-500" />}
            </div>
          </button>
          {expandedRepo === repo && (
            <div className="px-5 pb-4 space-y-2">
              {files.map((file, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-zinc-800/30 hover:bg-zinc-800/50 transition-colors">
                  <span className={cn(
                    'mt-0.5 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider flex-shrink-0',
                    file.action === 'create' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                  )}>
                    {file.action === 'create' ? 'NEW' : 'MOD'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <code className="text-xs text-blue-300 font-mono break-all">{file.path}</code>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{file.desc}</p>
                  </div>
                  <span className={cn(
                    'text-[9px] px-1.5 py-0.5 rounded font-medium flex-shrink-0',
                    file.impact === 'high' ? 'bg-red-500/15 text-red-400' : file.impact === 'medium' ? 'bg-amber-500/15 text-amber-400' : 'bg-zinc-700 text-zinc-400'
                  )}>
                    {file.impact === 'high' ? '高影响' : file.impact === 'medium' ? '中影响' : '低影响'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function TabAPIChanges({ data }: { data: ApiChangeItem[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
        <Plug className="h-4 w-4 text-violet-400" />前后端接口变动
      </h3>
      {data.length === 0 ? (
        <p className="text-xs text-zinc-500">AI 未返回接口变动数据。</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-800/60">
                {['方法', '接口路径', '变更类型', '关键字段', '调用方', '状态'].map(header => (
                  <th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((api, index) => (
                <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                  <td className="px-3 py-2.5">
                    <span className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded font-bold font-mono',
                      api.method === 'POST' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400'
                    )}>{api.method}</span>
                  </td>
                  <td className="px-3 py-2.5"><code className="text-xs text-zinc-200 font-mono">{api.path}</code></td>
                  <td className="px-3 py-2.5 text-xs text-amber-300">{api.change}</td>
                  <td className="px-3 py-2.5"><code className="text-[11px] text-zinc-400 font-mono">{api.fields}</code></td>
                  <td className="px-3 py-2.5 text-xs text-zinc-400">{api.caller}</td>
                  <td className="px-3 py-2.5">
                    <span className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded font-medium',
                      api.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                    )}>
                      {api.status === 'confirmed' ? '已确认' : 'TBD'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function TabRegression({ data }: { data: RegressionItem[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
        <TestTube className="h-4 w-4 text-emerald-400" />回归测试矩阵
      </h3>
      {data.length === 0 ? (
        <p className="text-xs text-zinc-500">AI 未返回回归测试数据。</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-800/60">
                {['优先级', '地区', '产品线', '场景描述', '预期结果', '说明'].map(header => (
                  <th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                  <td className="px-3 py-2.5">
                    <span className={cn('text-[10px] font-bold', row.priority === 'P0' ? 'text-red-400' : 'text-amber-400')}>{row.priority}</span>
                  </td>
                  <td className="px-3 py-2.5"><span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">{row.region}</span></td>
                  <td className="px-3 py-2.5 text-xs text-violet-300">{row.product}</td>
                  <td className="px-3 py-2.5 text-xs text-zinc-200">{row.scenario}</td>
                  <td className="px-3 py-2.5 text-xs text-zinc-400">{row.expected}</td>
                  <td className="px-3 py-2.5 text-xs text-zinc-500">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function TabIssues() {
  const { issues, updateIssue } = useWorkflow()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editResolution, setEditResolution] = useState('')

  const handleCloseIssue = (id: string) => {
    updateIssue(id, { status: 'closed', resolution: editResolution, resolvedAt: new Date().toISOString(), resolvedBy: 'DEV 手工补充' })
    setEditingId(null)
    setEditResolution('')
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-red-400" />开放问题与追问
        </h3>
        {issues.length === 0 ? (
          <p className="text-xs text-zinc-500">暂无开放问题。</p>
        ) : (
          <div className="space-y-2">
            {issues.map(issue => (
              <div key={issue.id} className={cn(
                'rounded-lg border p-4 transition-all',
                issue.status === 'closed' ? 'border-zinc-800/50 bg-zinc-900/30 opacity-60' :
                issue.priority === 'P0' ? 'border-red-500/20 bg-red-500/5' : 'border-amber-500/15 bg-amber-500/5'
              )}>
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => {
                      if (issue.status === 'closed') {
                        updateIssue(issue.id, { status: 'open', resolution: undefined })
                      } else {
                        setEditingId(issue.id)
                        setEditResolution('')
                      }
                    }}
                    className="mt-0.5 flex-shrink-0"
                  >
                    {issue.status === 'closed' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 hover:text-emerald-300 transition-colors" />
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
                      <span className="text-[10px] text-zinc-600">[{issue.owner}]</span>
                      <span className="text-[10px] text-zinc-700">§{issue.section}</span>
                    </div>
                    <p className={cn('text-sm', issue.status === 'closed' ? 'text-zinc-500 line-through' : 'text-zinc-300')}>{issue.desc}</p>
                    {issue.resolution && (
                      <p className="text-xs text-emerald-400/70 mt-1.5 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        {issue.resolution}
                        {issue.resolvedBy && <span className="text-zinc-600">（{issue.resolvedBy}）</span>}
                      </p>
                    )}
                  </div>
                </div>
                {editingId === issue.id && (
                  <div className="mt-3 ml-8 flex gap-2 animate-in fade-in duration-200">
                    <input
                      type="text"
                      value={editResolution}
                      onChange={(e) => setEditResolution(e.target.value)}
                      placeholder="输入结论以关闭此问题..."
                      className="flex-1 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && editResolution.trim() && handleCloseIssue(issue.id)}
                    />
                    <button
                      onClick={() => handleCloseIssue(issue.id)}
                      disabled={!editResolution.trim()}
                      className="px-3 h-8 rounded-lg text-xs font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-all"
                    >
                      关闭
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3 h-8 rounded-lg text-xs text-zinc-400 hover:bg-zinc-800 transition-all"
                    >
                      取消
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
