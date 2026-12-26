import type { Comparison, Explanation, ExplanationStep, Rule, TypedValue, Value } from './types'
import { typed } from './operand'

type Decision = Pick<Explanation, 'result' | 'reason'>

function sameType(a: Value, b: Value, rule: Rule): Decision {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) || Number.isNaN(b)) {
      const matchesNaN = rule === 'sameValue' || rule === 'sameValueZero'
      return { reason: 'nan', result: matchesNaN && Number.isNaN(a) && Number.isNaN(b) }
    }
    if (a === 0 && b === 0 && 1 / a !== 1 / b)
      return { reason: 'signed-zeros', result: rule !== 'sameValue' }
  }
  if (typeof a === 'object' && a !== null)
    return { reason: 'object-identity', result: a === b }
  if (typeof a === 'symbol')
    return { reason: 'symbol-identity', result: a === b }
  return { reason: 'same-type', result: a === b }
}

function mixedNumbers(n: number, big: bigint): Decision {
  if (!Number.isFinite(n))
    return { reason: 'non-finite-number', result: false }
  // 比较已存储的数学值，不能把 BigInt 转成可能丢失精度的 Number。
  return { reason: 'number-bigint', result: Number.isInteger(n) && BigInt(n) === big }
}

// 只处理经 operand.ts 校验的普通对象、数组和内置布尔包装对象。
function primitive(value: object): Value {
  const first = value.valueOf()
  return typeof first === 'object' ? value.toString() : first
}

// 按 IsLooselyEqual 的分支顺序处理。转换后重入规则，始终保留用户原始左右位置。
function derive(left: TypedValue, right: TypedValue, rule: Rule, steps: ExplanationStep[]): Decision {
  const a = left.value
  const b = right.value
  if (left.type === right.type)
    return sameType(a, b, rule)
  if (rule !== 'loose')
    return { reason: 'different-types', result: false }

  function convert(side: ExplanationStep['side'], operation: ExplanationStep['rule'], value: Value) {
    const before = side === 'left' ? left : right
    const after = typed(value)
    steps.push({ side, rule: operation, before, after })
    return side === 'left' ? derive(after, right, rule, steps) : derive(left, after, rule, steps)
  }

  if ((a === null && b === undefined) || (a === undefined && b === null))
    return { reason: 'null-undefined', result: true }

  if (typeof a === 'string' && typeof b === 'number')
    return convert('left', 'string-to-number', Number(a))
  if (typeof a === 'number' && typeof b === 'string')
    return convert('right', 'string-to-number', Number(b))

  if ((typeof a === 'bigint' && typeof b === 'string') || (typeof a === 'string' && typeof b === 'bigint')) {
    let integer: bigint
    try {
      integer = BigInt(typeof a === 'string' ? a : b)
    }
    catch (error) {
      if (error instanceof SyntaxError)
        return { reason: 'invalid-bigint-string', result: false }
      throw error
    }
    return convert(typeof a === 'string' ? 'left' : 'right', 'string-to-bigint', integer)
  }

  if (typeof a === 'boolean')
    return convert('left', 'boolean-to-number', Number(a))
  if (typeof b === 'boolean')
    return convert('right', 'boolean-to-number', Number(b))

  // 空值不会触发对象转原始值，但另一侧若为布尔值，仍须先转为数字。
  if (a === null || a === undefined || b === null || b === undefined)
    return { reason: 'nullish-mismatch', result: false }
  if (typeof a === 'object')
    return convert('left', 'object-to-primitive', primitive(a))
  if (typeof b === 'object')
    return convert('right', 'object-to-primitive', primitive(b))

  if (typeof a === 'number' && typeof b === 'bigint')
    return mixedNumbers(a, b)
  if (typeof a === 'bigint' && typeof b === 'number')
    return mixedNumbers(b, a)
  return { reason: 'symbol-mismatch', result: false }
}

export function explain(comparison: Comparison, rule: Rule): Explanation | null {
  const steps: ExplanationStep[] = []
  const decision = derive(typed(comparison.left.value), typed(comparison.right.value), rule, steps)
  if (decision.result !== comparison.results[rule]) {
    if (import.meta.env?.DEV)
      throw new Error(`判等推导与原生结果不一致 (${rule})`)
    return null
  }
  return { rule, ...decision, steps }
}
