import type { Comparison, Operand } from './types'

export function compare(left: Operand, right: Operand): Comparison {
  const a = left.value
  const b = right.value
  return {
    left,
    right,
    results: {
      // eslint-disable-next-line eqeqeq
      loose: a == b,
      strict: a === b,
      sameValue: Object.is(a, b),
      sameValueZero: [a].includes(b),
    },
  }
}

export function comprehensive({ results }: Comparison) {
  return results.strict ? 'strict' : results.loose ? 'loose' : 'none'
}
