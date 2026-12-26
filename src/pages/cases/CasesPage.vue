<script setup lang="ts">
import type { CaseStudy } from '~/data/cases'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import { pocket, reveal } from '~/composables/useScreen'
import { RULES } from '~/core/types'
import { CASES, TOPICS } from '~/data/cases'

const route = useRoute()
const router = useRouter()
const topic = ref(0)
const list = useTemplateRef('list')
const items = computed(() => CASES.filter(item => !topic.value || item.group === topic.value))
const current = shallowRef<CaseStudy>()
const invalid = ref(false)
const shareRevision = ref(0)
let position = 0
function select(index: number) {
  topic.value = index
  nextTick(() => {
    if (!list.value)
      return
    if (list.value.getBoundingClientRect().top < 0)
      list.value.scrollIntoView({ block: 'start' })
    reveal(list.value, { opacity: 0.45, transform: 'translateY(6px)' })
  })
}
function restore() {
  const { case: id, rule } = route.query
  if (route.path !== '/cases' || id === undefined)
    return
  const item = CASES.find(item => item.id === id)
  const requested = rule === undefined ? item?.rule : RULES.find(r => r === rule)
  invalid.value = !item || !requested
  if (item && requested) {
    shareRevision.value++
    current.value = { ...item, rule: requested }
  }
  router.replace('/cases')
}
onActivated(() => {
  restore()
  window.scrollTo(0, position)
})
watch(() => route.query.case, restore)
onBeforeRouteLeave(() => {
  position = window.scrollY
})
onDeactivated(() => {
  current.value = undefined
})
</script>

<template>
  <div :class="pocket ? 'case-header' : 'shelf'">
    <div :class="pocket ? 'mast' : 'sectionTitle'">
      <h1><BaseIcon v-if="!pocket" name="book" />经典案例</h1>
      <ReadingCat v-if="pocket" /><span id="total" role="status">{{ items.length }} 个案例</span>
    </div>
    <div :class="pocket ? 'filter7' : 'filters'">
      <div :class="pocket ? 'switch7' : 'topics'" aria-label="案例分类">
        <button
          v-for="(caption, i) in TOPICS"
          :key="i"
          class="btn"
          :aria-pressed="topic === i"
          :class="{ on: topic === i }"
          @click="select(i)"
        >
          {{ caption }}
        </button>
      </div>
    </div>
  </div>
  <p v-if="invalid" class="warning" role="alert">
    案例链接无效，请从列表中选择。<button @click="invalid = false">
      关闭
    </button>
  </p>
  <div ref="list" :class="pocket ? 'set7' : 'collection'">
    <CaseCard v-for="item in items" :key="item.id" :item="item" :compact="pocket" @click="current = item" />
  </div>
  <CasePreview v-if="current" :key="shareRevision" :item="current" @dismiss="current = undefined" />
</template>
