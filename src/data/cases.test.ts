import { expect, it } from 'vitest'
import { caseComparison } from '~/core/caseStudy'
import { explain } from '~/core/explain'
import { literal } from '~/core/presentation'
import { RULES } from '~/core/types'
import { CASES } from './cases'

it('案例 ID、四规则真值与宽松比较的每个转换落点', () => {
  const expected: Record<string, [string, ...string[]]> = {
    'array-false': ['1000', 'right:0', 'left:""', 'left:0'],
    'zero-empty': ['1000', 'right:0'],
    'false-string': ['0000', 'right:0', 'left:NaN'],
    'nullish': ['1000'],
    'nan': ['0011'],
    'signed-zero': ['1101'],
    'bigint-number': ['1000'],
    'array-one': ['1000', 'left:"1"', 'left:1'],
    'arrays': ['0000'],
    'shared-array': ['1111'],
    'objects': ['0000'],
    'shared-object': ['1111'],
    'space': ['1000', 'left:0'],
    'symbols': ['0000'],
    'wrapper': ['1000', 'right:0', 'left:false', 'left:0'],
    'nested': ['1000', 'left:""'],
    'boolean': ['1000', 'left:1', 'right:1'],
    'infinities': ['0000'],
    'bigint-string': ['1000', 'right:1n'],
    'array-string': ['1000', 'left:"0"'],
    'includes': ['0011'],
    'negated-array': ['1000', 'right:0', 'left:""', 'left:0'],
  }
  expect(CASES.map(item => item.id)).toEqual(Object.keys(expected))
  for (const item of CASES) {
    const pair = caseComparison(item)
    const results = RULES.map(rule => Number(pair.results[rule])).join('')
    expect(
      [results, ...explain(pair, 'loose')!.steps.map(step => `${step.side}:${literal(step.after.value)}`)],
      item.id,
    ).toEqual(expected[item.id])
  }
})
