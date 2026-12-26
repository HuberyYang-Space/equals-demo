<script setup lang="ts">
import { reduced, reveal } from '~/composables/useScreen'

defineProps<{ title: string, plain?: boolean }>()
const emit = defineEmits<{ dismiss: [] }>()
const root = useTemplateRef('root')
let pull: { id: number, y: number } | undefined
let bounce: Animation | undefined
function down(e: PointerEvent) {
  const el = root.value
  const target = e.target as Element
  if (
    !el?.classList.contains('reason')
    || !e.isPrimary
    || e.button !== 0
    || target.closest('button')
    || !target.closest('.caption')
  ) {
    return
  }
  bounce?.cancel()
  pull = { id: e.pointerId, y: e.clientY }
  el.setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!root.value || pull?.id !== e.pointerId || reduced.value === 'reduce')
    return
  root.value.style.transform = `translateY(${Math.max(0, e.clientY - pull.y)}px)`
}
function end(e: PointerEvent) {
  const el = root.value
  if (!el || pull?.id !== e.pointerId)
    return
  const close = e.type === 'pointerup' && e.clientY - pull.y > 64
  pull = undefined
  const transform = el.style.transform
  el.style.removeProperty('transform')
  if (close)
    emit('dismiss')
  else if (transform)
    bounce = reveal(el, { transform }, 170)
}
function outside(e: MouseEvent) {
  const rect = root.value?.getBoundingClientRect()
  if (rect && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom))
    emit('dismiss')
}
onMounted(() => root.value?.showModal())
onBeforeUnmount(() => root.value?.close())
</script>

<template>
  <dialog
    ref="root"
    :aria-label="title"
    @cancel.prevent="emit('dismiss')"
    @click.self="outside"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="end"
    @pointercancel="end"
    @lostpointercapture="end"
  >
    <div v-if="!plain" class="caption">
      <h2>{{ title }}</h2>
      <button class="tool" aria-label="关闭" @click="emit('dismiss')">
        <BaseIcon name="close" />
      </button>
    </div>
    <slot />
  </dialog>
</template>
