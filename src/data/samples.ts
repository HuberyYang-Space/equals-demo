// ID 会写入分享数据，调整矩阵顺序时保持不变。工厂让实验能显式选择独立引用。
const DEFAULTS = {
  'true': () => true,
  'false': () => false,
  'zero': () => 0,
  'negative-zero': () => -0,
  'one': () => 1,
  'nan': () => Number.NaN,
  'empty-string': () => '',
  'string-zero': () => '0',
  'string-one': () => '1',
  'string-false': () => 'false',
  'null': () => null,
  'undefined': () => undefined,
  'bigint-zero': () => 0n,
  'empty-array': () => [],
  'array-one': () => [1],
  'empty-object': () => ({}),
}

export const SAMPLE_FACTORIES = Object.freeze({
  ...DEFAULTS,
  'infinity': () => Infinity,
  'negative-infinity': () => -Infinity,
  'negative-one': () => -1,
  'string-negative-one': () => '-1',
  'space': () => ' ',
  'string-true': () => 'true',
  'bigint-one': () => 1n,
  // eslint-disable-next-line symbol-description -- 定稿样本是无描述的 Symbol()
  'symbol': () => Symbol(),
  'array-zero': () => [0],
  'nested-array': () => [Object.freeze([])],
  // eslint-disable-next-line no-new-wrappers, unicorn/new-for-builtins -- 预置包装对象用于展示拆箱行为
  'boxed-false': () => new Boolean(false),
})

export type SampleId = keyof typeof SAMPLE_FACTORIES
export const DEFAULT_SAMPLE_IDS = Object.freeze(Object.keys(DEFAULTS) as SampleId[])
