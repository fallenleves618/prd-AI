'use client'

import type React from 'react'

export type TDTab = 'scope' | 'files' | 'changes' | 'types' | 'api' | 'regression' | 'risks' | 'checklist'

export interface TDTabConfig {
  id: TDTab
  label: string
  icon: React.ElementType
}

export interface TDFileItem {
  id: number
  path: string
  region: string
  product: string
  action: string
  desc: string
}

export interface ChangeItem {
  id: string
  file: string
  region: string
  nature: string
  before: string
  after: string
  notes: string
}

export interface RegressionMatrixItem {
  priority: 'P0' | 'P1'
  region: string
  product: string
  scenario: string
  expected: string
  note: string
}

export interface ChecklistItem {
  item: string
  scope: string
  status: boolean
  owner: string
}
