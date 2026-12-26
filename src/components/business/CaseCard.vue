<script setup lang="ts">
import type { CaseStudy } from '~/data/cases'
import { caseComparison } from '~/core/caseStudy'
import { expression, shared } from '~/core/presentation'

const props = defineProps<{ item: CaseStudy, compact: boolean, mini?: boolean }>()
const c = computed(() => caseComparison(props.item))
const label = computed(() => props.item.prelude ? '[] == ![]' : expression(c.value, props.item.rule))
const ICONS = ['transform', 'number', 'cubes'] as const
</script>

<template>
  <button
    :class="[compact ? 'case7' : 'example', `g${item.group}`, { mini: mini && !compact, mini7: mini && compact }]"
    aria-haspopup="dialog"
  >
    <span :class="compact ? 'caseTitle' : 'exHeading'"><i><BaseIcon :name="ICONS[item.group - 1]" /></i><span>{{ item.title }}</span><BaseIcon name="arrow" /></span>
    <span :class="compact ? 'fact7' : 'exFormula'"><code :class="{ medium: compact && label.length > 14 }">{{ label }}</code><TruthBadge :value="c.results[item.rule]" /></span>
    <span v-if="!mini" :class="compact ? 'caseNote' : 'exNote'">{{ item.note }}</span>
    <span v-else-if="shared(c)" class="u-sr-only">{{ item.note }}</span>
  </button>
</template>
