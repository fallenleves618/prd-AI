import { activationH5PrdReviewSkill } from './activation-h5/prd-review.skill'
import type { PrdReviewSkill } from './types'

const SKILLS: Record<string, PrdReviewSkill> = {
  [activationH5PrdReviewSkill.id]: activationH5PrdReviewSkill,
}

export function loadPrdReviewSkill(skillId: string): PrdReviewSkill {
  const skill = SKILLS[skillId]

  if (!skill) {
    throw new Error(`Unknown PRD review skill: ${skillId}`)
  }

  return skill
}
