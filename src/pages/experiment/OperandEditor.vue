<script setup lang="ts">
import type { Side } from '~/composables/useExperiment'
import type { Comparison, Mode } from '~/core/types'
import BaseDialog from '~/components/base/BaseDialog.vue'
import { replaceValue } from '~/composables/useExperiment'
import { freshSample, parseOperand, SAMPLES } from '~/core/operand'
import { literal, primaryRule, typeName } from '~/core/presentation'

const props = defineProps<{
  side: Side
  comparison: Comparison
  mode: Mode
  manual: boolean
  text?: string
  inline?: boolean
  compact?: boolean
}>()
const emit = defineEmits<{
  apply: [value: Comparison]
  dismiss: []
  draft: [value: Comparison | undefined]
  snapshot: [text: string, manual: boolean]
}>()
const current = props.comparison[props.side]
const custom = ref(props.manual)
const raw = ref(
  props.text
  ?? (current.source === 'custom'
    ? current.input
    : ['boxed-false', 'symbol', 'nested-array'].includes(current.id)
        ? ''
        : literal(current.value)),
)
const input = useTemplateRef('input')
const preview = computed(() => {
  try {
    const operand = parseOperand(raw.value)
    return { comparison: replaceValue(props.comparison, props.side, operand), kind: typeName(operand) }
  }
  catch (error) {
    return { error: error instanceof Error ? error.message : '请输入有效的值' }
  }
})
const groups = new Map<string, (typeof SAMPLES)[number][]>()
for (const sample of SAMPLES) {
  const type = typeName(sample)
  if (!groups.has(type))
    groups.set(type, [])
  groups.get(type)!.push(sample)
}
const title = props.side === 'left' ? 'A · 左操作数' : 'B · 右操作数'
function apply() {
  if (preview.value.comparison)
    emit('apply', preview.value.comparison)
}
watch(
  preview,
  (v) => {
    if (props.inline)
      emit('draft', v.comparison)
  },
  { immediate: true },
)
function focusInput() {
  input.value?.focus({ preventScroll: true })
  input.value?.select()
}
onMounted(focusInput)
watch(custom, () => nextTick(focusInput))
watch([raw, custom], () => emit('snapshot', raw.value, custom.value), { flush: 'sync' })
</script>

<template>
  <component
    :is="inline ? 'div' : BaseDialog"
    :title="title"
    :class="inline ? 'inline-editor' : manual || compact ? 'reason paper7 editor7' : ''"
    @dismiss="emit('dismiss')"
    @keydown.esc.stop.prevent="emit('dismiss')"
  >
    <div v-if="!inline && compact" class="switch7">
      <button class="btn" :aria-pressed="!custom" @click="custom = false">
        内置样本
      </button><button class="btn" :aria-pressed="custom" @click="custom = true">
        自定义
      </button>
    </div>
    <div :class="[side === 'left' ? 'a' : 'b', { pick7: compact }]">
      <div v-if="!custom" class="values" :class="side === 'left' ? 'a' : 'b'">
        <div v-for="[name, group] in groups" :key="name" class="valueGroup">
          <h3>{{ name }}</h3>
          <div class="choices">
            <button
              v-for="o in group"
              :key="o.id"
              class="btn"
              :class="{ on: current.source === 'sample' && current.id === o.id }"
              @click="emit('apply', replaceValue(comparison, side, freshSample(o.id)))"
            >
              {{ literal(o.value) }}
            </button>
          </div>
        </div>
      </div>
      <form v-else data-draft :class="inline ? 'inlineForm' : 'editForm'" @submit.prevent="apply">
        <label v-if="!inline" for="raw7">输入值</label><span class="kind7">{{ preview.kind }}</span>
        <input
          id="raw7"
          ref="input"
          v-model="raw"
          :aria-label="`自定义${title.slice(4)}`"
          type="text"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          enterkeyhint="done"
          :aria-invalid="!!preview.error"
          placeholder="输入 1、&quot;1&quot;、1n 或 []"
          @keydown.enter="$event.isComposing && $event.preventDefault()"
        >
        <template v-if="!inline">
          <div id="hint7">
            字符串用双引号，数组和对象支持一层。
          </div>
          <div class="snips7">
            <button
              v-for="s in ['1', '&quot;1&quot;', '1n', '[]', '{}']"
              :key="s"
              type="button"
              class="btn"
              @click="raw = s"
            >
              {{ s }}
            </button>
          </div>
        </template>
        <div class="preview7" aria-live="polite">
          <p v-if="preview.error" class="err7">
            {{ preview.error }}
          </p>
          <template v-else-if="!inline && preview.comparison">
            <ResultFact :comparison="preview.comparison" :rule="primaryRule(preview.comparison, mode)" /><RuleResults
              compact
              preview
              :comparison="preview.comparison"
              :rule="primaryRule(preview.comparison, mode)"
            />
          </template>
        </div>
        <div class="foot7">
          <button type="button" class="btn" @click="emit('dismiss')">
            取消
          </button>
          <button type="submit" class="btn primary" :disabled="!preview.comparison">
            {{ inline ? '确定' : '使用这个值' }}<BaseIcon name="check" />
          </button>
        </div>
      </form>
    </div>
  </component>
</template>
