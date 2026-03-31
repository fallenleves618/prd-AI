'use client'

import {
  Code2,
  Globe,
  HelpCircle,
  Plug,
  TestTube,
  Users,
} from 'lucide-react'
import type { ReportTabConfig } from './types'

export const REPORT_TABS: ReportTabConfig[] = [
  { id: 'scope', label: '范围速览', icon: Globe },
  { id: 'responsibilities', label: '职责归属', icon: Users },
  { id: 'fe-changes', label: 'FE 改动全景', icon: Code2 },
  { id: 'api', label: '接口变动', icon: Plug },
  { id: 'regression', label: '回归范围', icon: TestTube },
  { id: 'issues', label: '开放问题', icon: HelpCircle },
]
