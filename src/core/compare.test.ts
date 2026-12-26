import type { Value } from './types'
import { describe, expect, it } from 'vitest'
import { compare, comprehensive } from './compare'
import { DEFAULT_SAMPLES, freshSample, getSample, parseOperand, SAMPLES } from './operand'

describe('内置样本与输入边界', () => {
  it('对齐 V7 的默认顺序、扩展值和行列身份', () => {
    expect(DEFAULT_SAMPLES.map(o => o.value)).toStrictEqual([
      true,
      false,
      0,
      -0,
      1,
      Number.NaN,
      '',
      '0',
      '1',
      'false',
      null,
      undefined,
      0n,
      [],
      [1],
      {},
    ])
    expect(SAMPLES.slice(16).map(o => o.value)).toStrictEqual([
      Infinity,
      -Infinity,
      -1,
      '-1',
      ' ',
      'true',
      1n,
      expect.any(Symbol),
      [0],
      [[]],
      expect.any(Boolean),
    ])
    expect(new Set(SAMPLES.map(o => o.id)).size).toBe(27)
    for (const sample of SAMPLES) {
      expect(getSample(sample.id)).toBe(sample)
      expect(Object.isFrozen(sample)).toBe(true)
      expect(Object.isFrozen(sample.value)).toBe(true)
    }
    expect(Object.isFrozen((getSample('nested-array').value as unknown[])[0])).toBe(true)
    expect(getSample('boxed-false').value?.valueOf()).toBe(false)
  })

  it('样本可按身份复用或独立创建', () => {
    for (const sample of SAMPLES.filter(o => o.type === 'Object' || o.type === 'Symbol')) {
      expect(Object.values(compare(sample, sample).results)).toEqual([true, true, true, true])
      expect(Object.values(compare(sample, freshSample(sample.id)).results)).toEqual([false, false, false, false])
    }
    const a = parseOperand('[]')
    expect(compare(a, a).results.strict).toBe(true)
    expect(compare(a, parseOperand('[]')).results.strict).toBe(false)
  })

  it('恢复本机偏好时遇到过期 ID 或原型方法名应明确报错', () => {
    for (const id of ['retired-sample', 'constructor', 'toString']) {
      expect(() => getSample(id)).toThrow(RangeError)
      expect(() => freshSample(id)).toThrow(RangeError)
    }
  })

  it('同名字段不能覆盖受限值，字符串内的冒号和引号不计作字段', () => {
    for (const text of ['{"a":[[0]],"a":1}', '{"a":1e999,"a":0}', '{"a":1,"\\u0061":2}'])
      expect(() => parseOperand(text)).toThrow(/重复/)
    expect(parseOperand('{"a:b":"x\\":y","b":":)"}').value).toEqual({ 'a:b': 'x":y', 'b': ':)' })
  })

  it('保留类型、正负零、特殊数字及一层 JSON 的语义', () => {
    const values = ['1', '"1"', '1n', ' -0 ', 'NaN', 'Infinity', '-Infinity', 'undefined', 'null', 'false', '" "', '[-0,"x",null]', '{"x":-0}']
    expect(values.map(s => parseOperand(s).value)).toStrictEqual([
      1,
      '1',
      1n,
      -0,
      Number.NaN,
      Infinity,
      -Infinity,
      undefined,
      null,
      false,
      ' ',
      [-0, 'x', null],
      { x: -0 },
    ])
  })

  it.each(['', 'x', '1 + 1', 'new Boolean(false)', 'Symbol()', '01n', '1e999', '[1e999]', '[[]]', '{"a":{}}', '{"__proto__":1}', '{"valueOf":1}', '{"toString":null}', '1'.repeat(1025)])('拒绝非法或超出范围的输入 %s', (s) => {
    expect(() => parseOperand(s)).toThrow()
  })
})

function referenceResults(a: Value, b: Value) {
  return {
    // eslint-disable-next-line eqeqeq
    loose: a == b,
    strict: a === b,
    sameValue: Object.is(a, b),
    sameValueZero: a === b || (Number.isNaN(a) && Number.isNaN(b)),
  }
}

describe('矩阵', () => {
  it('核对 27 × 27 × 4 项结果，并独立检查综合分类', () => {
    let count = 0
    for (const left of SAMPLES) {
      for (const right of SAMPLES) {
        const expected = referenceResults(left.value, right.value)
        const actual = compare(left, right)
        expect(actual.results, `${left.id} × ${right.id}`).toStrictEqual(expected)
        expect(comprehensive(actual)).toBe(expected.strict ? 'strict' : expected.loose ? 'loose' : 'none')
        count += Object.keys(actual.results).length
      }
    }
    expect(count).toBe(2916)
  })

  it('默认 256 格的三个类别保持定稿分布', () => {
    const counts = { strict: 0, loose: 0, none: 0 }
    for (const a of DEFAULT_SAMPLES) {
      for (const b of DEFAULT_SAMPLES)
        counts[comprehensive(compare(a, b))]++
    }
    expect(counts).toEqual({ strict: 17, loose: 50, none: 189 })
  })
})
