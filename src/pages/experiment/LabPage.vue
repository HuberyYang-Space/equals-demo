<script setup lang="ts">
import type { Side } from '~/composables/useExperiment'
import type { Comparison, Rule } from '~/core/types'
import type { CaseStudy } from '~/data/cases'
import { useRoute, useRouter } from 'vue-router'
import { canShareIdentity, useExperiment } from '~/composables/useExperiment'
import { pocket, reveal } from '~/composables/useScreen'
import { describeComparison, literal, primaryRule, shared, typeName } from '~/core/presentation'
import { decodeShare, ShareError } from '~/core/serialize'
import { codeFor } from '~/core/snippet'
import { CASES } from '~/data/cases'
import OperandEditor from './OperandEditor.vue'

const router = useRouter()
const { comparison, mode, load, setReference, swap, reset } = useExperiment()
const editor = shallowRef<{ side: Side, manual: boolean, text?: string }>()
const draft = shallowRef<Comparison>()
const why = ref(false)
const study = shallowRef<CaseStudy>()
const inline = computed(() => editor.value?.manual && !pocket.value)
const c = computed(() => (inline.value ? draft.value : comparison.value))
const rule = computed(() => primaryRule(comparison.value, mode.value))
const info = computed(() => describeComparison(comparison.value, rule.value))
const refs = computed(() => canShareIdentity(comparison.value))
const SIDES = ['left', 'right'] as const
const recommended = computed(() => (pocket.value ? [0, 5, 4, 8] : [0, 3, 4, 5, 8, 6]).map(i => CASES[i]))
const pair = useTemplateRef('pair')
function edit(side: Side, manual: boolean) {
  draft.value = undefined
  editor.value = { side, manual }
}
function snapshot(text: string, manual: boolean) {
  if (editor.value)
    editor.value = { ...editor.value, text, manual }
}
function dismiss() {
  const side = editor.value?.side
  editor.value = undefined
  draft.value = undefined
  if (side) {
    nextTick(() =>
      pair.value
        ?.querySelector<HTMLElement>(
          `.${side === 'left' ? 'a' : 'b'} .pickValue,.${side === 'left' ? 'a' : 'b'} .valSelect`,
        )
        ?.focus({ preventScroll: true }),
    )
  }
}
function apply(value: Comparison) {
  load(value, mode.value)
  dismiss()
}
function choose(value: Rule) {
  load(comparison.value, value)
}
function flip() {
  swap()
  reveal(pair.value?.querySelector('.tool svg') ?? null, { transform: 'rotate(-180deg)' }, 230)
  const boxes = pair.value?.querySelectorAll<HTMLElement>('.operand,.valBox')
  if (!boxes)
    return
  const distance = boxes[1].offsetLeft - boxes[0].offsetLeft
  boxes.forEach((el, i) => {
    el.getAnimations().forEach(a => a.cancel())
    reveal(el, { transform: `translateX(${i === 0 ? distance : -distance}px) scale(.94)`, opacity: 0.55 }, 245)
  })
}
function startOver() {
  dismiss()
  reset()
}
watch(pocket, () => {
  why.value = false
})
const invalid = ref('')
const route = useRoute()
watch(
  () => route.query.s,
  (payload) => {
    if (payload === undefined)
      return
    try {
      const shared = decodeShare(typeof payload === 'string' ? payload : '')
      dismiss()
      why.value = false
      study.value = undefined
      load(shared.comparison, shared.mode)
      invalid.value = ''
    }
    catch (error) {
      invalid.value
        = error instanceof ShareError && error.code === 'unsupported-version' ? '暂不支持此分享版本' : '分享链接无效'
    }
    router.replace('/lab')
  },
  { immediate: true },
)
</script>

<template>
  <div :class="pocket ? 'setup7' : 'card bench'">
    <div :class="pocket ? 'mast' : 'sectionTitle'">
      <h1><BaseIcon v-if="!pocket" name="flask" />判等实验</h1>
      <LabCat v-if="pocket" /><button class="btn quiet" @click="startOver">
        <BaseIcon name="reset" />重置
      </button>
    </div>
    <p v-if="invalid" role="alert" class="warning">
      {{ invalid }}，保留当前实验。<button @click="invalid = ''">
        关闭
      </button>
    </p>
    <section :class="{ bench7: pocket }">
      <div ref="pair" :class="pocket ? 'pair7' : 'pair'">
        <template v-for="(side, i) in SIDES" :key="side">
          <button v-if="i" class="tool" aria-label="交换左右操作数" :disabled="!!editor" @click="flip">
            <BaseIcon name="swap" />
          </button>
          <div :class="[pocket ? 'valBox' : 'operand', i ? 'b' : 'a']">
            <div v-if="!pocket" class="operandHead">
              <span><i>{{ i ? 'B' : 'A' }}</i>{{ i ? '右' : '左' }}操作数</span><button :disabled="!!editor" @click="edit(side, true)">
                <BaseIcon name="pen" />{{ comparison[side].source === 'custom' ? '编辑输入' : '自定义' }}
              </button>
            </div>
            <OperandEditor
              v-if="inline && editor?.side === side"
              v-bind="editor"
              inline
              :comparison="comparison"
              :mode="mode"
              @snapshot="snapshot"
              @draft="draft = $event"
              @apply="apply"
              @dismiss="dismiss"
            />
            <template v-else>
              <button
                :class="pocket ? 'valSelect' : 'pickValue'"
                :disabled="!!editor"
                :aria-label="`选择${i ? '右' : '左'}操作数，${literal(comparison[side].value)}`"
                aria-haspopup="dialog"
                @click="edit(side, false)"
              >
                <span v-if="pocket" class="valHead"><b>{{ i ? 'B' : 'A' }}</b><small>{{ typeName(comparison[side]) }}</small><BaseIcon name="down" /></span>
                <code
                  :class="
                    literal(comparison[side].value).length > 12
                      ? 'lengthy'
                      : literal(comparison[side].value).length > 7
                        ? 'medium'
                        : ''
                  "
                >{{ literal(comparison[side].value) }}</code><BaseIcon v-if="!pocket" name="down" />
              </button>
              <button v-if="pocket" class="edit7" @click="edit(side, true)">
                <BaseIcon name="pen" />{{ comparison[side].source === 'custom' ? '编辑输入' : '自定义' }}
              </button>
              <div v-else class="kind">
                <span>{{ typeName(comparison[side]) }}</span>
              </div>
            </template>
          </div>
        </template>
      </div>
      <div id="ref" :class="{ refs7: pocket }">
        <template v-if="refs && !inline">
          <div v-if="pocket" class="switch7">
            <button
              v-for="same in [false, true]"
              :key="Number(same)"
              class="btn"
              :aria-pressed="same === shared(comparison)"
              @click="setReference(same)"
            >
              {{
                comparison.left.type === 'Symbol'
                  ? same
                    ? '同一 Symbol'
                    : '不同 Symbol'
                  : same
                    ? '同一引用'
                    : '独立引用'
              }}
            </button>
          </div>
          <label v-else id="labRef"><input
            type="checkbox"
            :checked="shared(comparison)"
            @change="setReference(!shared(comparison))"
          >使用同一个{{ comparison.left.type === 'Symbol' ? ' Symbol' : '对象引用' }}</label>
        </template>
      </div>
      <div v-if="!pocket" class="tip">
        <BaseIcon name="idea" /><span>自定义支持基本值、单层数组和对象。字符串请用双引号包围。</span>
      </div>
    </section>
  </div>
  <section v-if="pocket" class="card live7" aria-label="实时结果">
    <div class="liveHead">
      <h2>实时结果</h2>
      <ShareButton :comparison="comparison" :mode="mode" />
    </div>
    <div aria-live="polite">
      <ResultFact :comparison="comparison" :rule="rule" />
    </div>
    <RuleResults compact :comparison="comparison" :rule="rule" @choose="choose" />
    <div class="insight">
      <BaseIcon name="idea" /><span>{{ info?.summary ?? '暂时无法提供可靠推导。' }}</span>
    </div>
    <div class="foot7">
      <CopyButton :text="codeFor(comparison, rule)" /><button class="btn primary" @click="why = true">
        查看解析<BaseIcon name="arrow" />
      </button>
    </div>
  </section>
  <EqualityExplanation
    v-else-if="c"
    origin="lab"
    :comparison="c"
    :mode="mode"
    @choose="choose"
    @proceed="router.push('/')"
  />
  <div v-else class="card detail">
    <div class="blank">
      <img src="/logo.svg" alt="">
      <h2>等待有效输入</h2>
    </div>
  </div>
  <section :class="pocket ? 'more7' : 'more'">
    <div class="sectionTitle">
      <h2>试试这些比较</h2>
      <button @click="router.push('/cases')">
        全部案例<BaseIcon name="arrow" />
      </button>
    </div>
    <div :class="pocket ? 'set7' : 'collection'">
      <CaseCard v-for="item in recommended" :key="item.id" :item="item" mini :compact="pocket" @click="study = item" />
    </div>
  </section>
  <OperandEditor
    v-if="editor && !inline"
    v-bind="editor"
    :compact="pocket"
    :comparison="comparison"
    :mode="mode"
    @snapshot="snapshot"
    @apply="apply"
    @dismiss="dismiss"
  />
  <BaseDialog v-if="why" title="原理解析" class="reason paper7" plain @dismiss="why = false">
    <EqualityExplanation
      drawer
      origin="lab"
      :comparison="comparison"
      :mode="mode"
      @choose="choose"
      @close="why = false"
      @proceed="why = false"
    />
  </BaseDialog>
  <CasePreview v-if="study" :item="study" @loaded="dismiss" @dismiss="study = undefined" />
</template>
