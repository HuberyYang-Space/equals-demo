import type { Comparison, Mode, Rule, TypedValue, Value } from './types'
import { comprehensive } from './compare'
import { explain } from './explain'
import { hasIdentity } from './operand'

export const LABELS = {
  comprehensive: '综合判等',
  loose: '==',
  strict: '===',
  sameValue: 'Object.is()',
  sameValueZero: 'SameValueZero',
} as const
export const MARKS = { strict: '严格相等', loose: '仅宽松相等', none: '不相等' }
export type Mark = keyof typeof MARKS
export function mark(c: Comparison, m: Mode): Mark {
  return m === 'comprehensive' ? comprehensive(c) : !c.results[m] ? 'none' : m === 'strict' ? 'strict' : 'loose'
}
export function caption(k: Mark, m: Mode) {
  return m === 'comprehensive' ? MARKS[k] : String(k !== 'none')
}
export function primaryRule(c: Comparison, m: Mode): Rule {
  return m === 'comprehensive' ? (c.results.strict ? 'strict' : 'loose') : m
}
export function typeName(o: TypedValue) {
  return Array.isArray(o.value)
    ? 'Array'
    : Object.prototype.toString.call(o.value) === '[object Boolean]' && typeof o.value === 'object'
      ? 'Boolean 对象'
      : o.type
}
export function literal(v: Value): string {
  if (Object.is(v, -0))
    return '-0'
  if (typeof v === 'string')
    return JSON.stringify(v)
  if (typeof v === 'bigint')
    return `${String(v)}n`
  if (typeof v === 'object' && Object.prototype.toString.call(v) === '[object Boolean]')
    return 'new Boolean(false)'
  if (Array.isArray(v))
    return `[${v.map(literal).join(', ')}]`
  if (v && typeof v === 'object') {
    return `{${Object.entries(v)
      .map(([k, val]) => `${JSON.stringify(k)}: ${literal(val)}`)
      .join(', ')}}`
  }
  return String(v)
}
export function shared(c: Comparison) {
  return hasIdentity(c.left) && c.left.value === c.right.value
}
export function relation(c: Comparison) {
  const { left: l, right: r } = c
  if (shared(c))
    return `a = ${literal(l.value)}${l.type === 'Symbol' ? ' · 同一 Symbol' : ' · 同一引用'}`
  const identity = l.type === r.type && hasIdentity(l) ? (l.type === 'Symbol' ? ' · 独立 Symbol' : ' · 独立引用') : ''
  return `${typeName(l)} · ${typeName(r)}${identity}`
}
export function formula(a: string, b: string, rule: Rule) {
  if (rule === 'sameValue')
    return `Object.is(${a}, ${b})`
  if (rule === 'sameValueZero')
    return `SameValueZero(${a}, ${b})`
  return `${a} ${LABELS[rule]} ${b}`
}
export function expression(c: Comparison, rule: Rule) {
  return shared(c) ? formula('a', 'a', rule) : formula(literal(c.left.value), literal(c.right.value), rule)
}
export function describeComparison(c: Comparison, rule: Rule) {
  const info = explain(c, rule)
  if (!info)
    return null
  const { result, reason, steps } = info
  const eq = result ? '相等' : '不相等'
  const decision = {
    'same-type': `类型相同，值${eq}`,
    'different-types': '类型不同，这条规则不做类型转换',
    'nan': rule === 'sameValue' || rule === 'sameValueZero' ? 'NaN 只与 NaN 相等' : 'NaN 与任何数都不相等，包括自身',
    'signed-zeros': result ? '此规则把 +0 和 -0 视为相等' : 'Object.is 区分 +0 和 -0',
    'null-undefined': '宽松比较特例，null 与 undefined 相等',
    'nullish-mismatch': '空值不等于此非空值',
    'object-identity': result ? '两边引用同一个对象' : '对象按引用比较，内容相同也不能替代同一引用',
    'symbol-identity': result ? '两边是同一个 Symbol' : '分别创建的 Symbol 身份不同',
    'invalid-bigint-string': '字符串无法解析为 BigInt，比较返回 false',
    'number-bigint': `按 Number 与 BigInt 实际表示的数学值比较，两者${eq}`,
    'non-finite-number': '非有限数不可能等于 BigInt',
    'symbol-mismatch': 'Symbol 与另一种原始类型不相等',
  }[reason]
  let left = c.left.value
  let right = c.right.value
  const lines = steps.map(({ before, after, side, rule: operation }) => {
    if (side === 'left')
      left = after.value
    else right = after.value
    const title = {
      'boolean-to-number': '布尔值转为数字',
      'object-to-primitive':
        after.type === 'Boolean' ? '包装对象取出布尔值' : after.value === '' ? '对象转为空字符串' : '对象转为字符串',
      'string-to-number': '字符串转为数字',
      'string-to-bigint': '字符串转为 BigInt',
    }[operation]
    const conversion = `${side === 'left' ? '左侧' : '右侧'} ${literal(before.value)} (${typeName(before)}) → ${literal(after.value)} (${typeName(after)})`
    return { title, conversion, side, expression: formula(literal(left), literal(right), rule) }
  })
  let summary = `${decision}。`
  if (steps.length) {
    const finalType
      = typeof left === 'string'
        ? '字符串'
        : typeof left === 'boolean'
          ? '布尔值'
          : typeof left === 'bigint'
            ? 'BigInt'
            : '数字'
    if (result && reason === 'same-type' && literal(left).length < 28)
      summary = `宽松比较时，两边最终都是${finalType} ${literal(left)}。`
    else summary = `${lines.map(s => s.title).join('，')}。${summary}`
  }
  return { result, decision, lines, summary }
}
