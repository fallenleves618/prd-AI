'use client'

import type React from 'react'

export type ReportTab = 'scope' | 'responsibilities' | 'fe-changes' | 'api' | 'regression' | 'issues'

export interface ReportTabConfig {
  id: ReportTab
  label: string
  icon: React.ElementType
  badge?: string
}

export interface ContextLink {
  id: string
  label: string
  url: string
}

export interface BoundaryQuestion {
  id: number
  question: string
  answer: string
}
