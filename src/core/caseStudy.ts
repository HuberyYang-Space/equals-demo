import type { CaseStudy } from '~/data/cases'
import { compare } from './compare'
import { freshSample } from './operand'

export function caseComparison(item: CaseStudy) {
  const a = freshSample(item.left)
  return compare(a, item.same ? a : freshSample(item.right))
}
