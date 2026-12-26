import type { Comparison, Mode, Operand } from './types'
import { compare } from './compare'
import { freshSample, hasIdentity, parseOperand } from './operand'
import { RULES } from './types'

const VERSION = 1
const MAX_PAYLOAD_LENGTH = 16384
const MODES: readonly string[] = ['comprehensive', ...RULES]

export class ShareError extends Error {
  constructor(readonly code: 'invalid-share' | 'unsupported-version' | 'custom-disabled') {
    super(code)
  }
}

function encodeOperand(operand: Operand) {
  // 保留已校验的输入，避免普通 JSON 序列化丢失 -0、特殊数值和 BigInt。
  return operand.source === 'sample'
    ? ['sample', operand.id]
    : ['custom', operand.type, operand.input]
}

export function encodeShare({ left, right }: Comparison, mode: Mode, options?: { includeCustom: boolean }): string {
  if (!options?.includeCustom && (left.source === 'custom' || right.source === 'custom'))
    throw new ShareError('custom-disabled')

  const same = hasIdentity(left) && left.value === right.value
  return JSON.stringify([VERSION, mode, encodeOperand(left), same ? ['same'] : encodeOperand(right)])
}

function decodeOperand(data: unknown): Operand {
  if (Array.isArray(data)) {
    if (data.length === 2 && data[0] === 'sample' && typeof data[1] === 'string')
      return freshSample(data[1])
    if (data.length === 3 && data[0] === 'custom' && typeof data[2] === 'string') {
      const operand = parseOperand(data[2])
      if (operand.type === data[1])
        return operand
    }
  }
  throw new ShareError('invalid-share')
}

function isMode(mode: unknown): mode is Mode {
  return typeof mode === 'string' && MODES.includes(mode)
}

export function decodeShare(payload: string): { mode: Mode, comparison: Comparison } {
  if (typeof payload !== 'string' || payload.length > MAX_PAYLOAD_LENGTH)
    throw new ShareError('invalid-share')
  try {
    const data: unknown = JSON.parse(payload)
    if (!Array.isArray(data) || !Number.isSafeInteger(data[0]))
      throw new ShareError('invalid-share')
    if (data[0] !== VERSION)
      throw new ShareError('unsupported-version')
    const [, mode, a, b] = data
    if (data.length !== 4 || !isMode(mode))
      throw new ShareError('invalid-share')

    const left = decodeOperand(a)
    const same = Array.isArray(b) && b.length === 1 && b[0] === 'same'
    if (same && !hasIdentity(left))
      throw new ShareError('invalid-share')
    const right = same ? left : decodeOperand(b)
    return { mode, comparison: compare(left, right) }
  }
  catch (error) {
    if (error instanceof ShareError)
      throw error
    throw new ShareError('invalid-share')
  }
}
