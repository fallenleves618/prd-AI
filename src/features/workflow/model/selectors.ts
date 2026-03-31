'use client'

import type { TrackedIssue, WorkflowMetrics } from './types'

export function getWorkflowMetrics(
  issues: TrackedIssue[],
  responsibilitiesConfirmed: boolean
): WorkflowMetrics {
  const p0Issues = issues.filter(issue => issue.priority === 'P0')
  const p1Issues = issues.filter(issue => issue.priority === 'P1')
  const p0Open = p0Issues.filter(issue => issue.status === 'open').length
  const p0Closed = p0Issues.filter(issue => issue.status === 'closed').length
  const p1Open = p1Issues.filter(issue => issue.status === 'open').length
  const p1Closed = p1Issues.filter(issue => issue.status === 'closed').length
  const allP0Closed = p0Open === 0 && p0Issues.length > 0

  return {
    p0Open,
    p0Closed,
    p1Open,
    p1Closed,
    allP0Closed,
    tdReady: allP0Closed && responsibilitiesConfirmed,
  }
}
