export interface SkillOwnershipRules {
  own: string[]
  coOwn: string[]
  notOwn: string[]
}

export interface SkillQuestionRule {
  id: string
  question: string
  priority: 'P0' | 'P1'
  owner: string
  condition: string
}

export interface SkillModuleRule {
  name: string
  /** which repo this rule applies to; defaults to the skill's primary repo */
  repo?: string
  match: string[]
  paths: string[]
}

export interface SkillReportSection {
  id: string
  label: string
  description: string
}

export interface RepoScanConfig {
  repo: string
  scanRoots: string[]
}

export interface PrdReviewSkill {
  id: string
  version: string
  /** primary repo */
  repo: string
  team: string
  responsibilities: SkillOwnershipRules
  requiredReviewDimensions: string[]
  mustRaiseQuestions: SkillQuestionRule[]
  /** scan roots for the primary repo (kept for backward compat) */
  scanRoots: string[]
  /** multi-repo scan config; if omitted, only primary repo + scanRoots is used */
  repoScans?: RepoScanConfig[]
  moduleRules: SkillModuleRule[]
  reportSections: SkillReportSection[]
}
