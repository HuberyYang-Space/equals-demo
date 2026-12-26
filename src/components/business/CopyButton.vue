<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const props = defineProps<{ text: string, label?: string }>()
const fallback = ref(false)
const copied = ref(false)
const area = useTemplateRef('area')
const { start } = useTimeoutFn(
  () => {
    copied.value = false
  },
  1500,
  { immediate: false },
)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    start()
  }
  catch {
    fallback.value = true
    await nextTick()
    area.value?.select()
  }
}
</script>

<template>
  <button v-bind="$attrs" class="btn" @click="copy">
    <BaseIcon :name="copied ? 'check' : 'copy'" />{{ copied ? '已复制' : (label ?? '复制代码') }}
  </button>
  <Teleport to="body">
    <BaseDialog v-if="fallback" title="请手动复制" @dismiss="fallback = false">
      <textarea ref="area" aria-label="待复制内容" readonly :value="text" @focus="area?.select()" />
    </BaseDialog>
  </Teleport>
</template>
