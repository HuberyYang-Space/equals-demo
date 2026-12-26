import type { Comparison, Rule } from './types'
import { formula, literal, shared } from './presentation'

function operation(a: string, b: string, rule: Rule) {
  return rule === 'sameValueZero' ? `[${a}].includes(${b})` : formula(a, b, rule)
}
export function expressionFor(c: Comparison, rule: Rule) {
  const a = literal(c.left.value)
  const b = literal(c.right.value)
  // 单条可粘贴的表达式也必须只创建一次共享引用。
  if (shared(c))
    return `((a) => ${operation('a', 'a', rule)})(${a})`
  return operation(a.startsWith('{') ? `(${a})` : a, b, rule)
}
export function codeFor(c: Comparison, rule: Rule) {
  const a = literal(c.left.value)
  const b = shared(c) ? 'a' : literal(c.right.value)
  return [
    '{',
    `  const a = ${a}`,
    `  const b = ${b};`,
    `  ${operation('a', 'b', rule)} // ${String(c.results[rule])}`,
    '}',
  ].join('\n')
}
