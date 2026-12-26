<script setup lang="ts">
import type { Mark } from '~/core/presentation'

defineProps<{ kind: Mark }>()
</script>

<template>
  <i class="mark" :class="kind"><BaseIcon :name="kind" /></i>
</template>
