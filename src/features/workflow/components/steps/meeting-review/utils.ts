'use client'

import type { StepSnapshot } from '@/features/workflow/model/WorkflowContext'

export function downloadSnapshot(snapshot: StepSnapshot) {
  const json = JSON.stringify(snapshot, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `step-${snapshot.stepId}-${snapshot.stepName}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
