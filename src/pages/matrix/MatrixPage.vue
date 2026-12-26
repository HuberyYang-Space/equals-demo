<script setup lang="ts">
import type { Mode } from '~/core/types'
import type { SampleId } from '~/data/samples'
import { useRouter } from 'vue-router'
import { useExperiment } from '~/composables/useExperiment'
import { usePreferences } from '~/composables/usePreferences'
import { handheld, reduced, reveal } from '~/composables/useScreen'
import { compare } from '~/core/compare'
import { getSample } from '~/core/operand'
import { caption, expression, LABELS, literal, mark, primaryRule, shared, typeName } from '~/core/presentation'
import BoardLegend from './BoardLegend.vue'
import MatrixGrid from './MatrixGrid.vue'
import SamplePicker from './SamplePicker.vue'
import { useBoardLayout } from './useBoardLayout'
import { useMatrixSelection } from './useMatrixSelection'

const router = useRouter()
const { load } = useExperiment()
interface Point {
  x: number
  y: number
}
const { ids, mode, modes, apply } = usePreferences()
const values = computed(() => ids.value.map(getSample))
const table = computed(() => values.value.map(b => values.value.map(a => compare(a, b))))
const { position, locked } = useMatrixSelection(ids)
const preview = shallowRef<Point>()
const current = computed(() => (!locked.value && preview.value ? preview.value : position.value))
const c = computed(() => table.value[current.value.y][current.value.x])
const kind = computed(() => mark(c.value, mode.value))
const title = computed(() => caption(kind.value, mode.value))
const expr = computed(
  () =>
    (shared(c.value) ? `a = ${literal(c.value.left.value)} · ` : '')
    + expression(c.value, primaryRule(c.value, mode.value)),
)
const grid = useTemplateRef('grid')
const board = computed<HTMLElement | null>(() => grid.value?.$el ?? null)
const { solo, zoom, center, toggle, fit } = useBoardLayout(
  board,
  computed(() => values.value.length),
)
const modal = ref<'samples' | 'mode' | 'x' | 'y' | 'legend' | 'why'>()
const axes = ['x', 'y'] as const
const axis = computed(() => (modal.value === 'x' ? 'x' : 'y'))
const choices = computed(() =>
  values.value.map((_, i) =>
    mark(axis.value === 'x' ? table.value[position.value.y][i] : table.value[i][position.value.x], mode.value),
  ),
)
function proceed() {
  load(c.value, mode.value)
  close()
  router.push('/lab')
}
function close() {
  modal.value = undefined
}
function select(p: Point, cancel = false) {
  locked.value = !(cancel && locked.value && position.value.x === p.x && position.value.y === p.y)
  position.value = p
  preview.value = undefined
  close()
  nextTick(() => {
    center()
    fit()
  })
}
function choose(m: Mode) {
  if (modal.value !== 'why')
    close()
  apply(ids.value, m)
  nextTick(() => {
    fit()
    reveal(board.value, { opacity: 0.65 })
  })
}
function samples(next: SampleId[]) {
  const x = next.indexOf(ids.value[position.value.x])
  const y = next.indexOf(ids.value[position.value.y])
  select({ x: x < 0 ? 0 : x, y: y < 0 ? 1 : y })
  apply(next, mode.value)
}
async function why() {
  if (!locked.value) {
    select(position.value)
    return
  }
  if (handheld.value) {
    modal.value = 'why'
  }
  else if (solo.value) {
    await toggle()
    const detail = document.querySelector<HTMLElement>('.home>.detail')
    if (window.innerWidth <= 1080)
      detail?.scrollIntoView({ behavior: reduced.value === 'reduce' ? 'instant' : 'smooth', block: 'start' })
    detail?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }
}
function unlock() {
  locked.value = false
  preview.value = undefined
  nextTick(fit)
}
useEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || modal.value || document.querySelector('dialog[open]'))
    return
  if (solo.value)
    toggle()
  else unlock()
})
watch(handheld, () => {
  if (modal.value === 'why')
    close()
})
</script>

<template>
  <section class="card map">
    <div class="backing">
      <div class="wash" />
    </div>
    <div class="toolbar">
      <span class="focusLogo"><img src="/logo.svg" alt="">JS 判等</span>
      <div class="tabs">
        <button v-for="m in modes" :key="m" :class="{ on: m === mode }" :aria-pressed="mode === m" @click="choose(m)">
          {{ LABELS[m] }}
        </button>
      </div>
      <button id="pickMode" class="btn blue" :class="{ longMode: mode.startsWith('same') }" @click="modal = 'mode'">
        {{ LABELS[mode] }}<BaseIcon name="down" />
      </button>
      <div class="row">
        <button id="zoom" class="btn" :aria-label="zoom ? '返回全盘' : '放大棋盘'" @click="zoom = !zoom">
          <BaseIcon :name="zoom ? 'fit' : 'zoom'" />{{ zoom ? '全盘' : '放大' }}
        </button>
        <button
          id="sampleButton"
          class="btn"
          :aria-label="`选择样本，当前 ${ids.length} 项`"
          @click="modal = 'samples'"
        >
          <BaseIcon name="adjust" /><span class="sampleCaption">样本 · </span>{{ ids.length }}
        </button>
        <button
          id="expand"
          class="tool"
          :aria-label="solo ? '返回判等矩阵' : '全屏查看棋盘'"
          :aria-pressed="solo"
          @click="toggle"
        >
          <BaseIcon :name="solo ? 'shrink' : 'expand'" />
        </button>
      </div>
    </div>
    <MatrixGrid
      ref="grid"
      :values="values"
      :table="table"
      :mode="mode"
      :position="position"
      :locked="locked"
      :zoom="zoom"
      :solo="solo"
      @select="select"
      @preview="preview = $event"
      @legend="modal = 'legend'"
    />
    <BoardLegend :mode="mode" />
    <div class="focusBar">
      <BoardLegend :mode="mode" />
      <div class="readout">
        <template v-if="locked">
          <span class="row"><BaseIcon name="lock" /><code>{{ expr }}</code></span><ResultMark :kind="kind" /><strong>{{ title }}</strong>
        </template><template v-else>
          点选交叉格，锁定比较结果
        </template>
      </div>
      <button class="btn primary" @click="why">
        <BaseIcon name="panel" />{{ locked ? '查看解析' : '恢复' }}
      </button>
    </div>
    <div class="deck">
      <div class="compareLine">
        <code :class="expr.length > 25 ? 'denseCode' : expr.length > 16 ? 'longCode' : ''">{{
          locked ? expr : '滑动选格，松开锁定'
        }}</code><button
          class="tool"
          :style="{ visibility: locked ? 'visible' : 'hidden' }"
          aria-label="取消选中"
          @click="unlock"
        >
          <BaseIcon name="close" />
        </button>
      </div>
      <div class="pads">
        <div v-for="a in axes" :key="a" class="pad" :class="a">
          <button class="axisPick" aria-haspopup="dialog" @click="modal = a">
            <span><b>{{ a === 'x' ? '列' : '行' }}</b><small>{{ typeName(values[position[a]]) }}</small><BaseIcon name="down" /></span><code
              :key="position[a]"
              :class="{
                wrapped: literal(values[position[a]].value).length > 12,
                wideValue: literal(values[position[a]].value).length >= 8,
              }"
            >{{ literal(values[position[a]].value) }}</code>
          </button>
          <div class="nudge">
            <button
              v-for="d in [-1, 1]"
              :key="d"
              class="tool"
              :aria-label="(d === 1 ? '下一' : '上一') + (a === 'x' ? '列' : '行')"
              :disabled="!values[position[a] + d]"
              @click="select({ ...position, [a]: position[a] + d })"
            >
              <BaseIcon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <div class="answer">
        <div class="outcome" aria-live="polite">
          <template v-if="locked">
            <ResultMark :kind="kind" />
            <div>
              <strong>{{
                mode === 'comprehensive' ? title : kind === 'none' ? '不相等 · false' : '相等 · true'
              }}</strong><code v-if="mode === 'comprehensive'">== {{ c.results.loose }} <i /> === {{ c.results.strict }}</code><code v-else>{{ LABELS[mode] }}</code>
            </div>
          </template><strong v-else>点选格子或调整行列</strong>
        </div>
        <button class="btn primary" @click="why">
          {{ locked ? '查看解析' : '恢复' }}<BaseIcon :name="locked ? 'arrow' : 'reset'" />
        </button>
      </div>
    </div>
  </section>
  <template v-if="!handheld && !solo">
    <EqualityExplanation
      v-if="locked || preview"
      origin="matrix"
      :locked="locked"
      :class="{ stamped: locked, previewing: !locked }"
      :comparison="c"
      :mode="mode"
      @proceed="proceed"
      @choose="choose"
      @unlock="unlock"
      @close="toggle"
    />
    <aside v-else class="card detail">
      <div class="caption">
        <span>判等解析</span><button class="tool" aria-label="收起解析，全屏查看棋盘" @click="toggle">
          <BaseIcon name="close" />
        </button>
      </div>
      <div class="blank">
        <img alt="" src="/logo.svg">
        <h2>选两个值，比一比</h2>
        <p>点选交叉格，查看四种判等结果和推导。</p>
        <button class="btn primary" @click="select(position)">
          返回上次比较
        </button>
      </div>
    </aside>
  </template>
  <SamplePicker v-if="modal === 'samples'" :ids="ids" @dismiss="close" @apply="samples" />
  <BaseDialog v-else-if="modal === 'why'" title="原理解析" class="reason paper7" plain @dismiss="close">
    <EqualityExplanation
      origin="matrix"
      :comparison="c"
      :mode="mode"
      drawer
      @proceed="proceed"
      @choose="choose"
      @close="close"
    />
  </BaseDialog>
  <BaseDialog v-else-if="modal === 'mode'" title="选择判等规则" @dismiss="close">
    <div class="list">
      <button v-for="m in modes" :key="m" class="btn" :class="{ on: m === mode }" @click="choose(m)">
        {{ LABELS[m] }}<BaseIcon v-if="m === mode" name="check" />
      </button>
    </div>
  </BaseDialog>
  <BaseDialog v-else-if="modal === 'legend'" title="判等图例" @dismiss="close">
    <BoardLegend class="keyList" :mode="mode" />
  </BaseDialog>
  <BaseDialog v-else-if="modal" :title="axis === 'x' ? '选择列值' : '选择行值'" @dismiss="close">
    <div class="fixedAxis">
      {{ axis === 'x' ? '行' : '列' }}值固定为
      <code>{{ literal(values[position[axis === 'x' ? 'y' : 'x']].value) }}</code>
    </div>
    <div class="axisList" :class="axis">
      <button
        v-for="(k, i) in choices"
        :key="i"
        class="btn"
        :class="{ on: position[axis] === i }"
        @click="select({ ...position, [axis]: i })"
      >
        <code>{{ literal(values[i].value) }}</code><span><ResultMark :kind="k" /><small>{{ caption(k, mode) }}</small></span>
      </button>
    </div>
  </BaseDialog>
</template>
