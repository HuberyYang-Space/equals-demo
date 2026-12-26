import type { SampleId } from '../data/samples'
import type { Operand, TypedValue, Value } from './types'
import { DEFAULT_SAMPLE_IDS, SAMPLE_FACTORIES } from '../data/samples'

export function typed(value: Value): TypedValue {
  if (value === null)
    return { type: 'Null', value }
  switch (typeof value) {
    case 'undefined': return { type: 'Undefined', value }
    case 'boolean': return { type: 'Boolean', value }
    case 'number': return { type: 'Number', value }
    case 'bigint': return { type: 'BigInt', value }
    case 'string': return { type: 'String', value }
    case 'symbol': return { type: 'Symbol', value }
    default: return { type: 'Object', value }
  }
}

export function hasIdentity(value: TypedValue) {
  return value.type === 'Object' || value.type === 'Symbol'
}

export function isSampleId(id: unknown): id is SampleId {
  return typeof id === 'string' && Object.hasOwn(SAMPLE_FACTORIES, id)
}

export function freshSample(id: string) {
  if (!isSampleId(id))
    throw new RangeError('未知样本')
  const value = SAMPLE_FACTORIES[id]()
  return Object.freeze({ ...typed(Object.freeze(value)), source: 'sample' as const, id })
}

export const SAMPLES = Object.freeze(Object.keys(SAMPLE_FACTORIES).map(freshSample))
const BY_ID = new Map<string, typeof SAMPLES[number]>(SAMPLES.map(o => [o.id, o]))

export function getSample(id: string) {
  const operand = BY_ID.get(id)
  if (!operand)
    throw new RangeError('未知样本')
  return operand
}

export const DEFAULT_SAMPLES = Object.freeze(DEFAULT_SAMPLE_IDS.map(getSample))

const SPECIAL = new Map<string, Value>([
  ['undefined', undefined],
  ['NaN', Number.NaN],
  ['Infinity', Infinity],
  ['-Infinity', -Infinity],
])

function parseValue(input: string): Value {
  if (SPECIAL.has(input))
    return SPECIAL.get(input)
  if (/^-?(?:0|[1-9]\d*)n$/.test(input))
    return BigInt(input.slice(0, -1))

  const value: unknown = JSON.parse(input)
  if (isScalar(value))
    return value
  if (!value || typeof value !== 'object' || !Object.values(value).every(isScalar))
    throw new TypeError('仅支持有限数值和一层数组或普通对象')
  if (!Array.isArray(value)) {
    // JSON.parse 会吞掉重名字段。只允许一层对象，排除字符串后每个冒号对应一个字段。
    const fields = input.replace(/"(?:[^"\\]|\\.)*"/g, '').split(':').length - 1
    if (fields !== Object.keys(value).length)
      throw new TypeError('对象字段不能重复')
  }
  if (['__proto__', 'valueOf', 'toString'].some(key => Object.hasOwn(value, key)))
    throw new TypeError('不能覆盖原型或类型转换方法')
  return Object.freeze(value)
}

function isScalar(value: unknown): value is string | number | boolean | null {
  return value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)
}

export function parseOperand(text: string): Operand {
  if (text.length > 1024)
    throw new RangeError('输入不能超过 1024 个字符')
  const input = text.trim()
  try {
    return Object.freeze({ ...typed(parseValue(input)), source: 'custom', input })
  }
  catch (error) {
    if (error instanceof SyntaxError)
      throw new TypeError('请输入受支持的值，字符串需用双引号包裹')
    throw error
  }
}
