import type { Operand, Rule } from './types'
import { describe, expect, it, vi } from 'vitest'
import { compare } from './compare'
import { explain } from './explain'
import { freshSample, getSample, parseOperand, SAMPLES } from './operand'
import { RULES } from './types'

function trace(a: Operand, b: Operand, rule: Rule = 'loose') {
  const detail = explain(compare(a, b), rule)
  if (!detail)
    throw new Error('解析缺失')
  return detail
}

describe('按规范推导，不从表达式文本或原生结果反推', () => {
  it('四种规则逐对推导，只有宽松比较可能触发转换', () => {
    for (const a of SAMPLES) {
      for (const b of SAMPLES) {
        const comparison = compare(a, b)
        for (const rule of RULES) {
          const detail = explain(comparison, rule)!
          expect(detail.result, `${a.id} / ${rule} / ${b.id}`).toBe(comparison.results[rule])
          expect(detail.rule).toBe(rule)
          if (rule !== 'loose')
            expect(detail.steps).toHaveLength(0)
          const current = { left: a.value, right: b.value }
          for (const step of detail.steps) {
            expect(step.before.value).toBe(current[step.side])
            current[step.side] = step.after.value
            // 逐步回放，捕获转换位置错乱或中间表达式改变比较结果。
            // eslint-disable-next-line eqeqeq
            expect(current.left == current.right).toBe(detail.result)
          }
        }
      }
    }
  })

  it('[] == false 按 Boolean、Object、String 的顺序转换，换边只改变操作侧', () => {
    const a = parseOperand('[]')
    const b = parseOperand('false')
    const steps = [
      { rule: 'boolean-to-number', side: 'right', before: { type: 'Boolean', value: false }, after: { type: 'Number', value: 0 } },
      { rule: 'object-to-primitive', side: 'left', before: { type: 'Object', value: [] }, after: { type: 'String', value: '' } },
      { rule: 'string-to-number', side: 'left', before: { type: 'String', value: '' }, after: { type: 'Number', value: 0 } },
    ]
    expect(trace(a, b).steps).toStrictEqual(steps)
    expect(trace(b, a).steps).toStrictEqual(steps.map(s => ({ ...s, side: s.side === 'left' ? 'right' : 'left' })))
    expect(trace(a, b).result).toBe(true)
  })

  it('v7 回归：字符串 NaN 保持字符串，数值 NaN 命中数值规则', () => {
    const a = parseOperand('["NaN"]')
    const b = parseOperand('"NaN"')
    for (const [x, y] of [[a, b], [b, a]]) {
      const detail = trace(x, y)
      expect(detail).toMatchObject({ result: true, reason: 'same-type' })
      expect(detail.steps).toHaveLength(1)
      expect(detail.steps[0].after).toStrictEqual({ type: 'String', value: 'NaN' })
    }
    const numeric = trace(b, parseOperand('0'))
    expect(numeric).toMatchObject({ result: false, reason: 'nan' })
    expect(numeric.steps[0].after).toStrictEqual({ type: 'Number', value: Number.NaN })
  })

  it('v7 回归：8 个有序组合中，布尔值必须先转数字，空值保持原样', () => {
    for (const flag of [true, false]) {
      for (const nil of ['null', 'undefined']) {
        const b = parseOperand(String(flag))
        const n = parseOperand(nil)
        for (const [x, y] of [[b, n], [n, b]]) {
          const detail = trace(x, y)
          expect(detail).toMatchObject({ result: false, reason: 'nullish-mismatch' })
          expect(detail.steps).toStrictEqual([{
            side: x === b ? 'left' : 'right',
            rule: 'boolean-to-number',
            before: { type: 'Boolean', value: flag },
            after: { type: 'Number', value: flag ? 1 : 0 },
          }])
        }
      }
    }
    expect(trace(getSample('null'), getSample('undefined'))).toMatchObject({ steps: [], result: true, reason: 'null-undefined' })
    expect(trace(getSample('empty-array'), getSample('null')).steps).toEqual([])
  })

  it('对象身份比较不拆箱，包装对象与原始值比较时取出布尔值', () => {
    const boxed = getSample('boxed-false')
    const symbol = getSample('symbol')
    for (const rule of RULES) {
      expect(trace(boxed, freshSample('boxed-false'), rule)).toMatchObject({ steps: [], result: false, reason: 'object-identity' })
      expect(trace(symbol, symbol, rule)).toMatchObject({ steps: [], result: true, reason: 'symbol-identity' })
      expect(trace(symbol, freshSample('symbol'), rule)).toMatchObject({ steps: [], result: false, reason: 'symbol-identity' })
    }
    const detail = trace(boxed, getSample('false'))
    expect(detail.steps.map(s => s.after.value)).toStrictEqual([0, false, 0])
    expect(detail.result).toBe(true)
    expect(trace(getSample('nested-array'), getSample('empty-string')).steps[0].after.value).toBe('')
    expect(trace(getSample('empty-object'), parseOperand('"[object Object]"')).result).toBe(true)
    expect(trace(symbol, getSample('empty-array')).steps[0].after.value).toBe('')
  })

  it('number 与 BigInt 按数学值比较，不能先把大整数转成 Number', () => {
    const big = parseOperand('9007199254740993n')
    const rounded = parseOperand('9007199254740992')
    expect(trace(big, rounded)).toMatchObject({ reason: 'number-bigint', result: false, steps: [] })
    expect(trace(parseOperand('1.1'), getSample('bigint-one')).result).toBe(false)
    expect(trace(getSample('infinity'), big).reason).toBe('non-finite-number')
    expect(trace(getSample('bigint-one'), parseOperand('"1.0"'))).toMatchObject({ result: false, reason: 'invalid-bigint-string', steps: [] })
    const hex = trace(parseOperand('"0x1"'), getSample('bigint-one'))
    expect(hex.steps[0]).toMatchObject({ side: 'left', rule: 'string-to-bigint', after: { type: 'BigInt', value: 1n } })
    expect(hex.result).toBe(true)
  })

  it('正负零和 NaN 各自有明确规则', () => {
    const zero = getSample('zero')
    const negative = getSample('negative-zero')
    const nan = getSample('nan')
    expect(RULES.map(r => trace(zero, negative, r).result)).toEqual([true, true, false, true])
    expect(RULES.map(r => trace(nan, nan, r).result)).toEqual([false, false, true, true])
    for (const r of RULES) {
      expect(trace(zero, negative, r).reason).toBe('signed-zeros')
      expect(trace(nan, nan, r).reason).toBe('nan')
    }
  })

  it('故意传入相反结果时拒绝错误解析，生产保留原结果', () => {
    const source = compare(getSample('empty-array'), getSample('false'))
    for (const rule of RULES) {
      const bad = { ...source, results: { ...source.results, [rule]: !source.results[rule] } }
      expect(() => explain(bad, rule)).toThrow(/不一致/)
      try {
        vi.stubEnv('DEV', false)
        expect(explain(bad, rule)).toBeNull()
        expect(bad.results[rule]).toBe(!source.results[rule])
      }
      finally {
        vi.unstubAllEnvs()
      }
    }
  })
})
