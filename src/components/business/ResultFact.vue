<script setup lang="ts">
import type { Comparison, Rule } from '~/core/types'
import { expression, literal, shared } from '~/core/presentation'

const props = defineProps<{ comparison: Comparison, rule: Rule }>()
const text = computed(() => expression(props.comparison, props.rule))
</script>

<template>
  <code v-if="shared(comparison)" class="def7">const a = {{ literal(comparison.left.value) }}</code>
  <div class="fact7">
    <code :class="{ lengthy: text.length > 24, medium: text.length > 14 && text.length <= 24 }">{{ text }}</code><TruthBadge :value="comparison.results[rule]" />
  </div>
</template>
