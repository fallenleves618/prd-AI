'use client'

import React, { useState } from 'react'
import { cn } from '@/shared/lib/utils'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Eye,
  FileCode,
  FolderTree,
  Globe,
  Loader2,
  MessageSquareText,
  Plug,
  RefreshCw,
  TestTube,
  ThumbsUp,
} from 'lucide-react'
import { useWorkflow } from '@/features/workflow/model/WorkflowContext'
import type {
  ChangeItem,
  ChecklistItem,
  RegressionMatrixItem,
  TDFileItem,
} from './types'

export function TDScope() {
  const { phases, selectedPhase } = useWorkflow()
  const phase = phases.find(item => item.id === selectedPhase)

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><Globe className="h-4 w-4 text-blue-400" />〇、变动范围速览</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <tbody>
            {[
              ['地区', phase?.regions.map(region => `@${region}`).join(' / ') || 'TBD'],
              ['产品线', `${phase?.regions.map(region => `@${region}: ${phase.products.join('/')}`).join('；') || 'TBD'}`],
              ['涉及仓库', 'activation_h5 / user_center_admin / Seller Center UC PC'],
              ['Jira', 'UC-2024-SG-PIN (TBD)'],
              ['版本 / 上线日期', 'TBD'],
            ].map(([label, value], index) => (
              <tr key={index} className={cn('border-t border-zinc-800/50 first:border-0', index % 2 === 0 && 'bg-zinc-800/20')}>
                <td className="px-4 py-2.5 text-zinc-400 font-medium text-xs w-36">{label}</td>
                <td className="px-4 py-2.5 text-zinc-200 text-xs">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TDFiles({ files }: { files: TDFileItem[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><FolderTree className="h-4 w-4 text-blue-400" />一、改动文件清单</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-800/60">
              {['#', '文件路径', '地区/产品', '改动类型', '说明'].map(header => (
                <th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {files.map(file => (
              <tr key={file.id} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                <td className="px-3 py-2.5 text-xs text-zinc-500">{file.id}</td>
                <td className="px-3 py-2.5"><code className="text-xs text-blue-300 font-mono">{file.path}</code></td>
                <td className="px-3 py-2.5">
                  <div className="flex gap-1 flex-wrap">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">{file.region}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-400">{file.product}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <span className={cn('text-[10px] px-1.5 py-0.5 rounded font-bold', file.action === '新增' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400')}>{file.action}</span>
                </td>
                <td className="px-3 py-2.5 text-xs text-zinc-400">{file.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TDChanges({ items }: { items: ChangeItem[] }) {
  type ChangeStatus = 'pending' | 'approved' | 'rejected' | 'regenerating'

  const [statuses, setStatuses] = useState<Record<string, ChangeStatus>>(
    Object.fromEntries(items.map(item => [item.id, 'pending' as ChangeStatus]))
  )
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({})
  const [showFeedback, setShowFeedback] = useState<Record<string, boolean>>({})
  const [regenerationCount, setRegenerationCount] = useState<Record<string, number>>({})

  const approvedCount = Object.values(statuses).filter(status => status === 'approved').length
  const totalCount = items.length

  const handleApprove = (id: string) => {
    setStatuses(prev => ({ ...prev, [id]: 'approved' }))
    setShowFeedback(prev => ({ ...prev, [id]: false }))
  }

  const handleReject = (id: string) => {
    setShowFeedback(prev => ({ ...prev, [id]: true }))
  }

  const handleRegenerate = (id: string) => {
    setStatuses(prev => ({ ...prev, [id]: 'regenerating' }))
    setRegenerationCount(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
    setTimeout(() => {
      setStatuses(prev => ({ ...prev, [id]: 'pending' }))
      setShowFeedback(prev => ({ ...prev, [id]: false }))
      setFeedbacks(prev => ({ ...prev, [id]: '' }))
    }, 2000)
  }

  const handleCancelFeedback = (id: string) => {
    setShowFeedback(prev => ({ ...prev, [id]: false }))
    setFeedbacks(prev => ({ ...prev, [id]: '' }))
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
            <FileCode className="h-4 w-4 text-blue-400" />二、具体改动方案
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-500">{approvedCount}/{totalCount} 已确认</span>
            <div className="h-1.5 w-20 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${(approvedCount / totalCount) * 100}%` }}
              />
            </div>
            {approvedCount === totalCount && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">全部确认</span>
            )}
          </div>
        </div>
      </div>

      {items.map(item => {
        const status = statuses[item.id]
        const regeneration = regenerationCount[item.id] || 0

        return (
          <div
            key={item.id}
            className={cn(
              'rounded-xl border bg-zinc-900/60 overflow-hidden transition-all',
              status === 'approved' ? 'border-emerald-500/20' :
              status === 'regenerating' ? 'border-blue-500/30' :
              showFeedback[item.id] ? 'border-amber-500/20' :
              'border-zinc-800'
            )}
          >
            <div className="p-4 pb-3">
              <div className="flex items-center gap-3 mb-2">
                <code className="text-xs text-blue-300 font-mono">{item.file}</code>
                {regeneration > 0 && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-medium">第 {regeneration + 1} 版</span>
                )}
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">{item.region}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400">{item.nature}</span>
                  {status === 'approved' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />已确认
                    </span>
                  )}
                </div>
              </div>
            </div>

            {status === 'regenerating' && (
              <div className="px-4 pb-4">
                <div className="flex items-center gap-3 p-4 rounded-lg bg-blue-500/5 border border-blue-500/10">
                  <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
                  <span className="text-sm text-blue-300">根据反馈重新生成方案中...</span>
                </div>
              </div>
            )}

            {status !== 'regenerating' && (
              <div className="px-4 pb-3">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <div className="text-[11px] font-semibold text-red-400/70 mb-1.5">改动前</div>
                    <pre className="text-[11px] font-mono text-zinc-400 bg-zinc-800/50 rounded-lg p-3 overflow-x-auto leading-relaxed border border-red-500/10 max-h-48 overflow-y-auto">{item.before}</pre>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-400/70 mb-1.5">改动后</div>
                    <pre className="text-[11px] font-mono text-zinc-300 bg-zinc-800/50 rounded-lg p-3 overflow-x-auto leading-relaxed border border-emerald-500/10 max-h-48 overflow-y-auto">{item.after}</pre>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-blue-500/5 border border-blue-500/10 mb-3">
                  <p className="text-[11px] text-blue-300/70"><Eye className="h-3 w-3 inline mr-1" />实现说明：{item.notes}</p>
                </div>
              </div>
            )}

            {status !== 'regenerating' && (
              <div className="px-4 pb-4">
                {showFeedback[item.id] && status !== 'approved' && (
                  <div className="mb-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/15 animate-in fade-in slide-in-from-top-2 duration-200">
                    <label className="text-[11px] text-amber-400/80 font-medium mb-1.5 block">修改建议（请说明期望的改动方向）</label>
                    <textarea
                      value={feedbacks[item.id] || ''}
                      onChange={(event) => setFeedbacks(prev => ({ ...prev, [item.id]: event.target.value }))}
                      rows={3}
                      placeholder="例如：不要在 KYC 和 CONTRACT 之间插入 PIN_VERIFY，改为在 CONTRACT 之后增加 PIN 验证步骤..."
                      className="w-full rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all resize-none"
                      autoFocus
                    />
                    <div className="flex gap-2 mt-2 justify-end">
                      <button
                        onClick={() => handleCancelFeedback(item.id)}
                        className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:bg-zinc-800 transition-colors"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => handleRegenerate(item.id)}
                        disabled={!(feedbacks[item.id] || '').trim()}
                        className={cn(
                          'px-4 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all',
                          (feedbacks[item.id] || '').trim()
                            ? 'bg-amber-500/90 text-zinc-950 hover:bg-amber-400'
                            : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                        )}
                      >
                        <RefreshCw className="h-3 w-3" />
                        重新生成
                      </button>
                    </div>
                  </div>
                )}

                {status === 'pending' && !showFeedback[item.id] && (
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => handleReject(item.id)}
                      className="px-4 py-2 rounded-lg text-xs font-medium text-amber-400 hover:bg-amber-500/10 border border-amber-500/20 transition-all flex items-center gap-1.5"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" />
                      修改建议
                    </button>
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="px-4 py-2 rounded-lg text-xs font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 shadow-sm shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      确认采用
                    </button>
                  </div>
                )}

                {status === 'approved' && (
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-emerald-400/60 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />方案已确认
                    </span>
                    <button
                      onClick={() => setStatuses(prev => ({ ...prev, [item.id]: 'pending' }))}
                      className="text-[11px] text-zinc-500 hover:text-zinc-400 transition-colors"
                    >
                      撤回
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function TDTypes() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><Cpu className="h-4 w-4 text-blue-400" />三、新增/修改的类型与常量</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead><tr className="bg-zinc-800/60">
            {['文件', '变更项', '地区/产品', '变更内容'].map(header => (<th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>))}
          </tr></thead>
          <tbody>
            {[
              ['src/types/flow.ts', '新增 StepAction 枚举值', '@SG/@MX', "PIN_VERIFY = 'pin_verify'"],
              ['src/container/flowManager/types.ts', '新增 PinVerifyStepConfig', '@SG/@MX', 'step: StepAction.PIN_VERIFY'],
              ['client/src/config/types/contract.ts', '新增 ContractType', '全地区', "SG_SPL_PIN = 15"],
            ].map(([file, item, scope, content], index) => (
              <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="px-3 py-2.5"><code className="text-xs text-blue-300 font-mono">{file}</code></td>
                <td className="px-3 py-2.5 text-xs text-zinc-200">{item}</td>
                <td className="px-3 py-2.5"><span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400">{scope}</span></td>
                <td className="px-3 py-2.5"><code className="text-[11px] text-emerald-300 font-mono">{content}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TDAPI() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><Plug className="h-4 w-4 text-violet-400" />四、BE 接口变动</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead><tr className="bg-zinc-800/60">
            {['接口路径', '方法', '变更类型', '关键字段', '调用方'].map(header => (<th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>))}
          </tr></thead>
          <tbody>
            {[
              ['/api/v2/security/pin-verify', 'POST', '新增', 'pin: string → is_valid: boolean', 'UC FE'],
              ['/api/v2/contract/sign', 'POST', '修改', '新增 pin_token 字段', 'UC FE'],
              ['/api/v2/contract/addendum', 'GET', '新增', 'addendum_scenario=4, biz_type=5', 'FEs'],
            ].map(([path, method, change, fields, caller], index) => (
              <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="px-3 py-2.5"><code className="text-xs text-zinc-200 font-mono">{path}</code></td>
                <td className="px-3 py-2.5"><span className={cn('text-[10px] px-1.5 py-0.5 rounded font-bold font-mono', method === 'POST' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400')}>{method}</span></td>
                <td className="px-3 py-2.5 text-xs text-amber-300">{change}</td>
                <td className="px-3 py-2.5"><code className="text-[11px] text-zinc-400 font-mono">{fields}</code></td>
                <td className="px-3 py-2.5 text-xs text-zinc-400">{caller}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TDRegression({ data }: { data: RegressionMatrixItem[] }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><TestTube className="h-4 w-4 text-emerald-400" />五、回归测试矩阵</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead><tr className="bg-zinc-800/60">
            {['优先级', '地区', '产品', '场景', '预期', '说明'].map(header => (<th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>))}
          </tr></thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="px-3 py-2.5"><span className={cn('text-[10px] font-bold', row.priority === 'P0' ? 'text-red-400' : 'text-amber-400')}>{row.priority}</span></td>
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
    </div>
  )
}

export function TDRisks() {
  const { tdRisks, updateTDRisk } = useWorkflow()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [resolution, setResolution] = useState('')

  const handleClose = (id: string) => {
    if (!resolution.trim()) return
    updateTDRisk(id, { status: 'closed', resolution })
    setEditingId(null)
    setResolution('')
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-2 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" />六、TD Risk 清单</h3>
      <p className="text-[11px] text-zinc-500 mb-4">⚠️ 以下 P1 问题在 TD 阶段仍未关闭，标记为 TD Risk。不阻塞开发启动，但需在编码完成前对齐。</p>
      {tdRisks.length === 0 ? (
        <p className="text-sm text-zinc-600 text-center py-6">无 TD Risk，所有 P1 问题已关闭</p>
      ) : (
        <div className="space-y-2">
          {tdRisks.map(risk => (
            <div key={risk.id} className={cn(
              'rounded-lg border p-4 transition-all',
              risk.status === 'closed' ? 'border-zinc-800/50 bg-zinc-900/30' : 'border-amber-500/15 bg-amber-500/5'
            )}>
              <div className="flex items-start gap-3">
                {risk.status === 'closed' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-zinc-500">{risk.id}</span>
                    <span className="text-[10px] text-zinc-600">{risk.affectedSection}</span>
                  </div>
                  <p className={cn('text-sm', risk.status === 'closed' ? 'text-zinc-500' : 'text-zinc-300')}>{risk.desc}</p>
                  <p className="text-[11px] text-zinc-500 mt-1">{risk.impact}</p>
                  {risk.resolution && (
                    <p className="text-xs text-emerald-400/70 mt-1.5 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />{risk.resolution}</p>
                  )}
                </div>
                {risk.status === 'open' && editingId !== risk.id && (
                  <button onClick={() => { setEditingId(risk.id); setResolution('') }} className="px-3 py-1.5 rounded-lg text-[11px] font-medium text-amber-400 hover:bg-amber-500/10 transition-colors">
                    输入结论
                  </button>
                )}
              </div>
              {editingId === risk.id && (
                <div className="mt-3 ml-8 flex gap-2 animate-in fade-in duration-200">
                  <input type="text" value={resolution} onChange={(event) => setResolution(event.target.value)} placeholder="输入确认结论..." className="flex-1 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/30" autoFocus onKeyDown={(event) => event.key === 'Enter' && handleClose(risk.id)} />
                  <button onClick={() => handleClose(risk.id)} disabled={!resolution.trim()} className="px-3 h-8 rounded-lg text-xs font-medium bg-emerald-500/90 text-zinc-950 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed transition-all">关闭</button>
                  <button onClick={() => setEditingId(null)} className="px-3 h-8 rounded-lg text-xs text-zinc-400 hover:bg-zinc-800 transition-all">取消</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function TDChecklist({
  items,
  states,
  onToggle,
}: {
  items: ChecklistItem[]
  states: boolean[]
  onToggle: (index: number) => void
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h3 className="text-sm font-bold text-zinc-200 mb-4 flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-emerald-400" />七、上线 Checklist</h3>
      <div className="overflow-hidden rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead><tr className="bg-zinc-800/60">
            {['', '项目', '地区/产品', '状态', '负责人'].map(header => (<th key={header} className="text-left px-3 py-2 text-zinc-400 font-medium text-[11px] uppercase tracking-wider">{header}</th>))}
          </tr></thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 cursor-pointer" onClick={() => onToggle(index)}>
                <td className="px-3 py-2.5 w-8">
                  <div className={cn('h-4 w-4 rounded border-2 flex items-center justify-center transition-colors', states[index] ? 'border-emerald-400 bg-emerald-500/20' : 'border-zinc-600')}>
                    {states[index] && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                  </div>
                </td>
                <td className={cn('px-3 py-2.5 text-xs', states[index] ? 'text-zinc-500 line-through' : 'text-zinc-200')}>{item.item}</td>
                <td className="px-3 py-2.5 text-xs text-zinc-400">{item.scope}</td>
                <td className="px-3 py-2.5"><span className={cn('text-[10px]', states[index] ? 'text-emerald-400' : 'text-zinc-500')}>{states[index] ? '✅' : '⬜'}</span></td>
                <td className="px-3 py-2.5 text-xs text-zinc-500">{item.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
