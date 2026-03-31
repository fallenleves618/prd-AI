'use client'

import type React from 'react'

export type CodingPhase = 'design' | 'diff-preview' | 'coding' | 'qa-review'

export interface CodingPhaseOption {
  id: CodingPhase
  label: string
  icon: React.ElementType
}

export interface CodingTask {
  id: string
  title: string
  status: 'pending'
}

export interface QAResultItem {
  id: string
  name: string
  url: string
  status: 'pass' | 'fail'
  detail: string
}
