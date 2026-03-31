'use client'

import {
  Bot,
  CheckCircle2,
  MessageSquare,
  Plus,
  RefreshCw,
  Sparkles,
  Upload,
  UserCircle,
} from 'lucide-react'
import type {
  ExtractedSignal,
  InputModeOption,
  SignalType,
} from './types'

export const INPUT_MODE_OPTIONS: InputModeOption[] = [
  { id: 'meeting', label: '粘贴文字稿', icon: MessageSquare },
  { id: 'upload', label: '上传文件', icon: Upload },
  { id: 'manual', label: '手工输入', icon: UserCircle },
]

export const MOCK_EXTRACTED_SIGNALS: ExtractedSignal[] = [
  { type: 'confirm', content: 'FEs biz_type 确认为 biz_type=5（Fast Pay / FEs）', source: 'PM', targetSection: '2.2', issueId: '4.2-Q1' },
  { type: 'confirm', content: 'Addendum_Scenario=4 为固定值，不需要动态传入', source: 'PM', targetSection: '2.2', issueId: '4.2-Q2' },
  { type: 'new-issue', content: '@MX 地区的 KYC 流程与 @SG 不同，需要额外确认 OCR 服务供应商', source: 'DEV', targetSection: '4.2' },
  { type: 'update', content: 'PIN 验证接口路径更新为 /api/v2/security/pin-verify', source: 'PM', targetSection: '2.2' },
]

export const SIGNAL_TYPE_CONFIG: Record<
  SignalType,
  {
    label: string
    color: string
    bg: string
    icon: typeof CheckCircle2
  }
> = {
  confirm: { label: '确认/关闭', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: CheckCircle2 },
  'new-issue': { label: '新增问题', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', icon: Plus },
  update: { label: '更新内容', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', icon: RefreshCw },
  'new-change': { label: '新增改动', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20', icon: Sparkles },
}

export const MATCH_BUTTON_ICON = Bot
