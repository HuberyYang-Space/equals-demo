<script setup lang="ts">
import type { Comparison, Mode, Operand } from '~/core/types'
import { handheld, reduced } from '~/composables/useScreen'
import { caption, literal, mark } from '~/core/presentation'
import OrbitArt from './OrbitArt.vue'

interface Point {
  x: number
  y: number
}
const props = defineProps<{
  values: Operand[]
  table: Comparison[][]
  mode: Mode
  position: Point
  locked: boolean
  zoom: boolean
  solo: boolean
}>()
const emit = defineEmits<{ select: [point: Point, toggle: boolean], preview: [point?: Point], legend: [] }>()
const grid = useTemplateRef('grid')
const names = computed(() => props.values.map(o => (o.value instanceof Boolean ? 'Booleanₒ' : literal(o.value))))
const cells = computed(() => props.table.map(row => row.map(c => mark(c, props.mode))))
const n = computed(() => props.values.length)
const hover = shallowRef<Point>()
const point = computed(() => hover.value ?? props.position)
const active = computed(() => props.locked || !!hover.value)
const parked = computed(() => props.locked && point.value.x === props.position.x && point.value.y === props.position.y)
const lens = shallowRef({ left: '0px', top: '0px' })
const drag = ref<number>()
const flash = ref(false)
const offset = computed(() => {
  const x = `calc(var(--unit) * ${point.value.x})`
  const y = `calc(var(--unit) * ${point.value.y})`
  return {
    x: `translate3d(${x},0,0)`,
    y: `translate3d(0,${y},0)`,
    both: `translate3d(${x},${y},0)`,
  }
})
let frame = 0
let timer: ReturnType<typeof setTimeout> | undefined
function clear() {
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  hover.value = undefined
  drag.value = undefined
  emit('preview')
}
function hit(e: PointerEvent) {
  const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.cell')
  if (!cell || !grid.value?.contains(cell))
    return
  return { x: Number(cell.dataset.x), y: Number(cell.dataset.y) }
}
function move(e: PointerEvent) {
  if (e.pointerType !== 'mouse' && drag.value !== e.pointerId)
    return
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    const p = hit(e)
    if (!p) {
      if (drag.value === undefined)
        clear()
      return
    }
    const finger = drag.value !== undefined
    lens.value = {
      left: `${Math.max(130, Math.min(innerWidth - 130, e.clientX))}px`,
      top: `${e.clientY < 80 ? e.clientY + 106 : e.clientY - (finger ? 38 : 20)}px`,
    }
    if (hover.value?.x === p.x && hover.value.y === p.y)
      return
    flash.value = false
    hover.value = p
    const eyes = grid.value?.parentElement?.querySelector<SVGElement>('.eyes')
    if (eyes && props.solo && reduced.value !== 'reduce') {
      eyes.style.transform = `translate(${(p.x / (n.value - 1) - 0.5) * 5 - 2}px,${(p.y / (n.value - 1) - 0.5) * 4 - 1}px)`
    }
    clearTimeout(timer)
    if (!props.locked)
      timer = setTimeout(emit, 65, 'preview', p)
  })
}
function down(e: PointerEvent) {
  if (!e.isPrimary || e.pointerType === 'mouse' || props.zoom || !hit(e))
    return
  drag.value = e.pointerId
  grid.value?.setPointerCapture(e.pointerId)
  move(e)
}
function up(e: PointerEvent) {
  if (e.pointerId !== drag.value)
    return
  const p = hit(e)
  clear()
  if (p)
    select(p)
}
function select(p: Point, toggle = true) {
  clear()
  emit('select', p, toggle)
  flash.value = false
  nextTick(() => {
    if (props.locked)
      flash.value = true
  })
}
function key(e: KeyboardEvent) {
  const delta: Record<string, number[]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }
  if (!delta[e.key])
    return
  e.preventDefault()
  const [dx, dy] = delta[e.key]
  const { x, y } = props.position
  if (x + dx < 0 || x + dx >= n.value || y + dy < 0 || y + dy >= n.value)
    return
  select({ x: x + dx, y: y + dy }, false)
  nextTick(() => grid.value?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true }))
}
watch([() => props.values, () => props.mode, () => props.solo, () => props.zoom], clear, { flush: 'sync' })
onBeforeUnmount(clear)
</script>

<template>
  <div class="board" :style="{ '--n': n }">
    <OrbitArt :class="{ sparkle: flash }" />
    <div
      ref="grid"
      class="matrix"
      :class="{ parked, showAim: active, flash }"
      @keydown="key"
      @pointerdown="down"
      @pointermove="move"
      @pointerleave="drag === undefined && clear()"
      @pointercancel="clear"
      @pointerup="up"
    >
      <span class="corner"><BaseIcon name="axis" />{{ n }}×{{ n }}<button class="keyGuide" @click="emit('legend')">图例</button></span>
      <span v-for="(name, x) in names" :key="x" class="col" :class="{ odd: x % 2, lit: active && x === point.x }"><span>{{ name }}</span></span>
      <div
        v-for="(row, y) in cells"
        :key="`row${y}`"
        v-memo="[
          row,
          position.y === y ? position.x : -1,
          locked,
          active && point.y === y ? point.x : -1,
          flash && position.y === y,
        ]"
        class="matrix-row"
      >
        <span class="axisY" :class="{ odd: y % 2, lit: active && y === point.y }"><span>{{ names[y] }}</span></span>
        <button
          v-for="(kind, x) in row"
          :key="x"
          class="cell"
          :class="{
            firstX: !x,
            firstY: !y,
            last: x === n - 1,
            base: y === n - 1,
            groupX: x && x % 4 === 0,
            groupY: y && y % 4 === 0,
            target: active && point.x === x && point.y === y,
            selected: locked && x === position.x && y === position.y,
            pop: flash && x === position.x && y === position.y,
          }"
          :data-x="x"
          :data-y="y"
          :aria-label="`${literal(values[x].value)} 与 ${literal(values[y].value)}，${caption(kind, mode)}`"
          :aria-pressed="locked && position.x === x && position.y === y"
          :tabindex="position.x === x && position.y === y ? 0 : -1"
          @click="select({ x, y })"
        >
          <ResultMark :kind="kind" />
        </button>
      </div>
      <div class="plane">
        <div class="lights">
          <i class="halo" :style="{ transform: offset.both }" />
        </div>
        <i class="bandX" :style="{ transform: offset.x }" /><i class="bandY" :style="{ transform: offset.y }" />
      </div>
      <div class="aim">
        <span class="rails"><b v-for="i in 4" :key="i" /></span><span class="brackets" :style="{ transform: offset.both }"><b v-for="i in 4" :key="i" /></span><span class="star" :class="{ hit: flash }" :style="{ transform: offset.both }"><i v-for="i in 6" :key="i" /></span>
      </div>
    </div>
    <Teleport to="body">
      <div
        v-if="hover && !parked"
        id="lens"
        :class="{ finger: handheld, longPair: names[point.x].length + names[point.y].length > 12 }"
        :style="lens"
      >
        <code>{{ names[point.x] }}</code><ResultMark :kind="cells[point.y][point.x]" /><code>{{ names[point.y] }}</code><small>{{ caption(cells[point.y][point.x], mode) }}</small>
      </div>
    </Teleport>
  </div>
</template>
