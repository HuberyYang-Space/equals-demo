import { expect, it } from 'vitest'
import { compare } from './compare'
import { getSample, parseOperand } from './operand'
import { describeComparison } from './presentation'

it('字符串 NaN 与数组比较，不涉及数字 NaN', () => {
  const a = parseOperand('["NaN"]')
  const b = parseOperand('"NaN"')
  for (const c of [compare(a, b), compare(b, a)]) {
    const info = describeComparison(c, 'loose')!
    expect(info.summary).toContain('字符串')
    expect(info.lines[0].expression).toBe('"NaN" == "NaN"')
    expect(info.lines[0].conversion).toContain('String')
    expect(info.result).toBe(true)
  }
})
it('布尔值和空值的 8 种组合先转数字', () => {
  for (const id of ['true', 'false']) {
    for (const n of ['null', 'undefined']) {
      const a = getSample(id)
      const b = getSample(n)
      for (const c of [compare(a, b), compare(b, a)]) {
        const info = describeComparison(c, 'loose')!
        expect(info.summary).toContain('数字')
        expect(info.lines[0].conversion).toContain('Number')
        expect(info.result).toBe(false)
      }
    }
  }
})
it('综合摘要用最终原始值讲清相等原因', () => {
  expect(describeComparison(compare(getSample('empty-array'), getSample('false')), 'loose')?.summary).toContain('数字 0')
})
