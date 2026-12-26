<script setup lang="ts">
import type { Mark } from '~/core/presentation'
import type { Mode } from '~/core/types'
import { caption } from '~/core/presentation'

const props = defineProps<{ mode: Mode }>()
const kinds = computed<Mark[]>(() =>
  props.mode === 'comprehensive' ? ['strict', 'loose', 'none'] : [props.mode === 'strict' ? 'strict' : 'loose', 'none'],
)
</script>

<template>
  <div class="legend">
    <span v-for="k in kinds" :key="k"><ResultMark :kind="k" />{{ caption(k, mode) }}</span>
  </div>
</template>
