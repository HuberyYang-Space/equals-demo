import type { Comparison, Mode, Operand } from '~/core/types'
import { compare } from '~/core/compare'
import { freshSample, hasIdentity, parseOperand } from '~/core/operand'
import { literal } from '~/core/presentation'

export type Side = 'left' | 'right'
function initial() {
  return compare(freshSample('empty-array'), freshSample('false'))
}
const session = shallowRef<{ comparison: Comparison, mode: Mode }>({ comparison: initial(), mode: 'comprehensive' })
export function canShareIdentity(c: Comparison) {
  return hasIdentity(c.left) && c.left.type === c.right.type && literal(c.left.value) === literal(c.right.value)
}
export function replaceValue(c: Comparison, side: Side, o: Operand) {
  return side === 'left' ? compare(o, c.right) : compare(c.left, o)
}
export function useExperiment() {
  const comparison = computed(() => session.value.comparison)
  const mode = computed(() => session.value.mode)
  function load(pair: Comparison, rule: Mode) {
    session.value = { comparison: pair, mode: rule }
  }
  function setReference(same: boolean) {
    const { left, right } = comparison.value
    if (!canShareIdentity(comparison.value))
      return
    const next = same ? left : right.source === 'sample' ? freshSample(right.id) : parseOperand(right.input)
    load(compare(left, next), mode.value)
  }
  function swap() {
    const { left, right } = comparison.value
    load(compare(right, left), mode.value)
  }
  function reset() {
    load(initial(), 'comprehensive')
  }
  return { comparison, mode, load, setReference, swap, reset }
}
