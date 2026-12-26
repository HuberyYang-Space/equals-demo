import type { Operand } from './types'
import { describe, expect, it } from 'vitest'
import { compare } from './compare'
import { freshSample, getSample, parseOperand, SAMPLES } from './operand'
import { decodeShare, encodeShare } from './serialize'
import { RULES } from './types'

function checkRoundTrip(a: Operand, b: Operand) {
  const comparison = compare(a, b)
  const encoded = encodeShare(comparison, 'comprehensive', { includeCustom: true })
  const result = decodeShare(encoded)
  expect(result.mode).toBe('comprehensive')
  expect(result.comparison.results).toEqual(comparison.results)
  for (const side of ['left', 'right'] as const) {
    const original = comparison[side]
    const copy = result.comparison[side]
    expect(copy.type).toBe(original.type)
    expect(copy.source).toBe(original.source)
    if (original.source === 'sample')
      expect(copy).toMatchObject({ id: original.id })
    if (original.type === 'Symbol')
      expect(copy.value).not.toBe(original.value)
    else
      expect(copy.value).toStrictEqual(original.value)
  }
  expect(encodeShare(result.comparison, result.mode, { includeCustom: true })).toBe(encoded)
}

describe('分享负载', () => {
  it('固定 v1 样本标识，防止编码与解码一起改名导致旧链接失效', () => {
    const ids = [
      'true',
      'false',
      'zero',
      'negative-zero',
      'one',
      'nan',
      'empty-string',
      'string-zero',
      'string-one',
      'string-false',
      'null',
      'undefined',
      'bigint-zero',
      'empty-array',
      'array-one',
      'empty-object',
      'infinity',
      'negative-infinity',
      'negative-one',
      'string-negative-one',
      'space',
      'string-true',
      'bigint-one',
      'symbol',
      'array-zero',
      'nested-array',
      'boxed-false',
    ]
    for (const [index, id] of ids.entries()) {
      const payload = JSON.stringify([1, 'loose', ['sample', id], ['sample', 'zero']])
      const { comparison } = decodeShare(payload)
      expect(comparison.left).toMatchObject({ id: SAMPLES[index].id, type: SAMPLES[index].type })
      expect(encodeShare(comparison, 'loose')).toBe(payload)
    }
  })

  it('全量样本保留稳定 ID、类型与同一或独立身份', () => {
    for (const left of SAMPLES) {
      for (const right of SAMPLES)
        checkRoundTrip(left, right)
      checkRoundTrip(left, freshSample(left.id))
    }
  })

  it('四种规则可复现，结果从操作数重新计算', () => {
    const comparison = compare(getSample('zero'), getSample('negative-zero'))
    for (const rule of RULES) {
      const encoded = encodeShare(comparison, rule)
      expect(JSON.parse(encoded)).toEqual([1, rule, ['sample', 'zero'], ['sample', 'negative-zero']])
      expect(decodeShare(encoded)).toEqual({ comparison, mode: rule })
    }
  })

  it('自定义内容须主动纳入，特殊值和对象成员的 -0 不丢失', () => {
    const sample = getSample('true')
    for (const input of ['"0"', '" "', '"NaN"', 'null', 'undefined', 'NaN', 'Infinity', '-Infinity', '-0', '123456789123456789n', '["😺",-0]', '{"x":-0}']) {
      const a = parseOperand(input)
      expect(() => encodeShare(compare(a, sample), 'strict')).toThrow(expect.objectContaining({ code: 'custom-disabled' }))
      expect(() => encodeShare(compare(sample, a), 'strict')).toThrow(expect.objectContaining({ code: 'custom-disabled' }))
      checkRoundTrip(a, a)
      checkRoundTrip(a, parseOperand(input))
      checkRoundTrip(sample, a)
    }
  })

  it('拒绝未知版本，异常数据与版本不支持可以区分', () => {
    expect(() => decodeShare('[2,"strict",["sample","zero"],["sample","zero"]]')).toThrow(expect.objectContaining({ code: 'unsupported-version' }))
    for (const text of [
      '!',
      'null',
      '[]',
      ' '.repeat(17000),
      '[1,"strict",null,[]]',
      '[1,"bad",["sample","one"],["sample","zero"]]',
      '[1,"strict",["sample","one"],["same"]]',
      '[1,"strict",["sample","constructor"],["same"]]',
      '[1,"strict",["sample","__proto__"],["same"]]',
      '[1,"strict",["sample","bad"],["sample","zero"]]',
      '[1,"strict",["same"],["same"]]',
      '[1,"loose",["custom","String","0"],["sample","zero"]]',
      '[1,"loose",["custom","Object","[[]]"],["same"]]',
      '[1,"loose",["custom","Object","alert(1)"],["same"]]',
      '[1,"strict",["sample","empty-array"],["same","x"]]',
      '[1,"strict",["sample","empty-array"],["same"],false]',
    ])
      expect(() => decodeShare(text)).toThrow(expect.objectContaining({ code: 'invalid-share' }))
  })
})
