<script setup lang="ts">
import type { CaseStudy } from '~/data/cases'
import { useRouter } from 'vue-router'
import { useExperiment } from '~/composables/useExperiment'
import { caseComparison } from '~/core/caseStudy'

const props = defineProps<{ item: CaseStudy }>()
const emit = defineEmits<{ dismiss: [], loaded: [] }>()
const rule = ref(props.item.rule)
const c = caseComparison(props.item)
const router = useRouter()
const { load } = useExperiment()
function proceed() {
  load(c, rule.value)
  emit('loaded')
  emit('dismiss')
  router.push('/lab')
}
</script>

<template>
  <BaseDialog :title="item.title" class="reason paper7" plain @dismiss="emit('dismiss')">
    <EqualityExplanation
      :title="item.title"
      :prelude="item.prelude"
      drawer
      origin="cases"
      :case-id="item.id"
      :comparison="c"
      :mode="rule"
      @choose="rule = $event"
      @close="emit('dismiss')"
      @proceed="proceed"
    />
  </BaseDialog>
</template>
