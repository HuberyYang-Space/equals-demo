<script setup lang="ts">
import type { Comparison, Rule } from '~/core/types'
import { LABELS } from '~/core/presentation'
import { RULES } from '~/core/types'

defineProps<{ comparison: Comparison, rule: Rule, compact?: boolean, preview?: boolean }>()
defineEmits<{ choose: [rule: Rule] }>()
</script>

<template>
  <div :class="compact ? 'rules7' : 'verdicts'" role="group" aria-label="四种规则的结果">
    <component
      :is="preview ? 'span' : 'button'"
      v-for="key in RULES"
      :key="key"
      :aria-pressed="preview ? undefined : rule === key"
      :class="{ on: rule === key }"
      @click="!preview && $emit('choose', key)"
    >
      <code>{{ LABELS[key] }}</code><TruthBadge :value="comparison.results[key]" />
    </component>
  </div>
</template>
