import type { SampleId } from '../data/samples'

export type Value = boolean | number | string | null | undefined | bigint | symbol | object
export type ValueType = 'Boolean' | 'Number' | 'String' | 'Null' | 'Undefined' | 'BigInt' | 'Symbol' | 'Object'
export interface TypedValue {
  readonly value: Value
  readonly type: ValueType
}

// 身份由真实值承载。ID 只标识样本配方，相同 ID 也可能对应两个独立对象。
export type Operand = TypedValue & (
  | { readonly source: 'sample', readonly id: SampleId }
  | { readonly source: 'custom', readonly input: string }
)

export const RULES = ['loose', 'strict', 'sameValue', 'sameValueZero'] as const
export type Rule = typeof RULES[number]
export type Mode = Rule | 'comprehensive'
export interface Comparison {
  readonly left: Operand
  readonly right: Operand
  readonly results: Readonly<Record<Rule, boolean>>
}

export interface ExplanationStep {
  readonly rule: 'boolean-to-number' | 'object-to-primitive' | 'string-to-number' | 'string-to-bigint'
  readonly side: 'left' | 'right'
  readonly before: TypedValue
  readonly after: TypedValue
}

export interface Explanation {
  readonly rule: Rule
  readonly result: boolean
  readonly reason: 'same-type' | 'different-types' | 'nan' | 'signed-zeros'
    | 'null-undefined' | 'nullish-mismatch' | 'object-identity' | 'symbol-identity'
    | 'invalid-bigint-string' | 'number-bigint' | 'non-finite-number' | 'symbol-mismatch'
  readonly steps: readonly ExplanationStep[]
}
