'use client'

import type React from 'react'

export type MeetingInputMode = 'meeting' | 'manual' | 'upload'
export type MeetingFilterPriority = 'all' | 'P0' | 'P1'
export type MeetingFilterStatus = 'all' | 'open' | 'closed'
export type SignalType = 'confirm' | 'new-issue' | 'update' | 'new-change'

export interface UploadedFileItem {
  name: string
  size: string
  type: string
}

export interface ExtractedSignal {
  type: SignalType
  content: string
  source: string
  targetSection: string
  issueId?: string
}

export interface InputModeOption {
  id: MeetingInputMode
  label: string
  icon: React.ElementType
}
