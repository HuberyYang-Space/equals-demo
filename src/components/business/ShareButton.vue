<script setup lang="ts">
import type { Comparison, Mode } from '~/core/types'
import { useRouter } from 'vue-router'
import { describeComparison, expression, primaryRule } from '~/core/presentation'
import { encodeShare } from '~/core/serialize'
import { codeFor, expressionFor } from '~/core/snippet'

const props = defineProps<{ comparison: Comparison, mode: Mode, caseId?: string }>()
const router = useRouter()
const open = ref(false)
const rule = computed(() => primaryRule(props.comparison, props.mode))
const custom = computed(() => [props.comparison.left, props.comparison.right].some(o => o.source === 'custom'))
const original = computed(() => props.caseId === 'negated-array' && rule.value === 'loose')
const source = computed(() => original.value ? '[] == ![]' : expressionFor(props.comparison, rule.value))
const text = computed(() => {
  const c = props.comparison
  const r = rule.value
  const label = original.value ? source.value : expression(c, r)
  return [`${label} → ${String(c.results[r])}`, describeComparison(c, r)?.summary ?? '', '', codeFor(c, r)].join('\n')
})
// 仅主动展开分享时构造地址，数据留在 URL 的片段内。
const url = computed(() => {
  const to = props.caseId
    ? { path: '/cases', query: { case: props.caseId, rule: rule.value } }
    : { path: '/lab', query: { s: encodeShare(props.comparison, props.mode, { includeCustom: true }) } }
  return new URL(router.resolve(to).href, location.href).href
})
</script>

<template>
  <button class="tool" aria-label="分享结果" aria-haspopup="dialog" @click="open = true">
    <BaseIcon name="share" />
  </button>
  <Teleport to="body">
    <BaseDialog v-if="open" title="分享结果" class="share-panel" @dismiss="open = false">
      <p>
        {{
          custom
            ? '分享链接会包含本次自定义输入。请确认没有敏感内容。'
            : caseId
              ? '打开链接可查看这个案例和所选规则。'
              : '打开链接可在实验中复现这次比较。'
        }}
      </p>
      <textarea readonly aria-label="结果与示例代码" :value="text" />
      <div class="actions">
        <CopyButton label="复制表达式" :text="source" />
        <CopyButton label="复制内容" :text="text" />
        <CopyButton class="primary" label="复制链接" :text="url" />
      </div>
    </BaseDialog>
  </Teleport>
</template>
