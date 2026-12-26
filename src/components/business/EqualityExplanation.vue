<script setup lang="ts">
import type { Comparison, Mode, Rule } from '~/core/types'
import {
  caption,
  describeComparison,
  expression,
  LABELS,
  literal,
  mark,
  primaryRule,
  relation,
  shared,
  typeName,
} from '~/core/presentation'
import { codeFor } from '~/core/snippet'

const props = defineProps<{
  comparison: Comparison
  mode: Mode
  drawer?: boolean
  origin: 'matrix' | 'lab' | 'cases'
  locked?: boolean
  title?: string
  prelude?: string
  caseId?: string
}>()
defineEmits<{ choose: [rule: Rule], unlock: [], close: [], proceed: [] }>()
const c = computed(() => props.comparison)
const rule = computed(() => primaryRule(c.value, props.mode))
const info = computed(() => describeComparison(c.value, rule.value))
const text = computed(() => expression(c.value, rule.value))
const kind = computed(() => mark(c.value, props.mode))
const success = computed(() => c.value.results[rule.value])
const identity = computed(() => relation(c.value).split(' · ').at(-1))
const SPEC = {
  loose: 'islooselyequal',
  strict: 'isstrictlyequal',
  sameValue: 'samevalue',
  sameValueZero: 'samevaluezero',
}
const CONCEPTS = {
  loose: '宽松相等会按规则转换类型。null 与 undefined 相等，但它们都不等于 0。',
  strict: '严格相等不会转换类型。两个对象只有引用相同时才相等。',
  sameValue: 'Object.is 认为两个 NaN 相等，能区分 +0 和 -0。',
  sameValueZero: '数组的 includes 使用同值零比较。两个 NaN 相等，+0 与 -0 也相等。',
}
</script>

<template>
  <div :class="drawer ? 'reader7' : 'card detail'" :aria-label="title || '判等详情'" :data-origin="origin">
    <div v-if="!drawer" class="sticker">
      <img alt="" src="/logo.svg">
    </div>
    <div class="caption">
      <h2 v-if="drawer">
        {{ title || '原理解析' }}
      </h2>
      <button v-else-if="locked" class="status pinned" aria-label="取消选中" @click="$emit('unlock')">
        <BaseIcon name="lock" />已锁定<BaseIcon name="close" />
      </button>
      <span v-else class="status"><BaseIcon :name="origin === 'lab' ? 'flask' : 'cursor'" />{{ origin === 'lab' ? '实时结果' : '预览中' }}</span>
      <div class="row">
        <ShareButton :comparison="c" :mode="mode" :case-id="caseId" />
        <button
          v-if="drawer || origin === 'matrix'"
          class="tool"
          :aria-label="drawer ? '关闭' : '收起解析，全屏查看棋盘'"
          @click="$emit('close')"
        >
          <BaseIcon name="close" />
        </button>
      </div>
    </div>
    <div :class="drawer ? 'body7' : 'explanation'">
      <p v-if="prelude" class="summary">
        {{ prelude }}
      </p>
      <template v-if="drawer">
        <ResultFact :comparison="c" :rule="rule" />
        <div class="types7">
          <span><b>A</b>{{ typeName(c.left) }}</span><span><b>B</b>{{ typeName(c.right) }}</span><span v-if="shared(c) || relation(c).split(' · ').length > 2">{{ identity }}</span>
        </div>
      </template>
      <template v-else>
        <div class="line">
          <div class="formula" :class="{ long: text.length > 16 || rule === 'sameValue' || rule === 'sameValueZero' }">
            <template v-if="text.length <= 16 && (rule === 'loose' || rule === 'strict')">
              <span>{{ shared(c) ? 'a' : literal(c.left.value) }}</span><em>{{ LABELS[rule] }}</em><span>{{ shared(c) ? 'a' : literal(c.right.value) }}</span>
            </template>
            <template v-else>
              {{ text }}
            </template>
          </div>
          <span class="tag">{{ caption(kind, mode) }}</span>
        </div>
        <div class="type">
          {{ relation(c) }}
        </div>
      </template>
      <RuleResults :comparison="c" :rule="rule" :compact="drawer" @choose="$emit('choose', $event)" />
      <section :class="drawer ? 'why7' : 'explanation'">
        <h3>
          <BaseIcon name="idea" />为什么{{
            mode === 'comprehensive' && kind === 'loose' ? '仅宽松相等' : success ? '相等' : '不相等'
          }}？
        </h3>
        <p class="summary">
          {{ info?.summary ?? '当前仅显示原生比较结果，暂时无法提供可靠推导。' }}
        </p>
      </section>
      <template v-if="info">
        <ol v-if="drawer" class="flow7">
          <li v-for="(step, i) in info.lines" :key="i" :class="step.side === 'left' ? 'a' : 'b'">
            <i>{{ i + 1 }}</i>
            <div>
              <div class="how7">
                <strong>{{ step.title }}</strong><small>{{ step.conversion }}</small>
              </div>
              <code>{{ step.expression }}</code>
            </div>
          </li>
          <li class="final7">
            <i><BaseIcon :name="success ? 'check' : 'close'" /></i>
            <div>
              <div class="how7">
                <strong>{{ info.decision }}</strong>
              </div>
              <code>{{ success }}</code>
            </div>
          </li>
        </ol>
        <div v-else class="steps">
          <div v-for="(step, i) in info.lines" :key="i" class="step">
            <i>{{ i + 1 }}</i><code>{{ step.expression }}</code><span>{{ step.title }}</span>
          </div>
          <div class="step">
            <i><BaseIcon :name="success ? 'check' : 'close'" /></i><code>{{ success }}</code><span>{{ info.decision }}</span>
          </div>
        </div>
        <details class="concept7">
          <summary>转换细节与规范</summary>
          <p v-for="(step, i) in info.lines" :key="i">
            {{ step.conversion }}
          </p>
          <p>{{ CONCEPTS[rule] }}</p>
          <a
            class="spec7"
            :href="`https://tc39.es/ecma262/multipage/abstract-operations.html#sec-${SPEC[rule]}`"
            target="_blank"
            rel="noopener noreferrer"
          >查看 ECMAScript 规范<BaseIcon name="arrow" /></a>
        </details>
      </template>
    </div>
    <div :class="drawer ? 'foot7' : 'actions'">
      <CopyButton :text="codeFor(c, rule)" />
      <button class="btn primary" @click="$emit('proceed')">
        <BaseIcon v-if="!drawer || origin === 'lab'" :name="origin === 'lab' && !drawer ? 'matrix' : 'flask'" />{{
          origin === 'lab' ? (drawer ? '继续实验' : '返回矩阵') : drawer ? '带入实验' : '在实验中打开'
        }}<BaseIcon v-if="origin !== 'lab'" name="arrow" />
      </button>
    </div>
  </div>
</template>
