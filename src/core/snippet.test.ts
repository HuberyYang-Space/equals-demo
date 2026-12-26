import { runInNewContext } from 'node:vm'
import { expect, it } from 'vitest'
import { compare } from './compare'
import { freshSample, getSample, parseOperand } from './operand'
import { codeFor, expressionFor } from './snippet'
import { RULES } from './types'

it('受控样例复制后能够在独立 JS 环境重现结论', () => {
  const obj = parseOperand('{"x":-0,"v":"\\""}')
  for (const id of [
    'empty-object',
    'symbol',
    'empty-array',
    'boxed-false',
    'negative-zero',
    'nan',
    'bigint-one',
    'string-one',
  ]) {
    const a = getSample(id)
    for (const c of [compare(a, a), compare(a, freshSample(id)), compare(obj, a), compare(a, obj)]) {
      for (const r of RULES) {
        expect(runInNewContext(expressionFor(c, r))).toBe(c.results[r])
        expect(runInNewContext(codeFor(c, r))).toBe(c.results[r])
      }
    }
  }
})
