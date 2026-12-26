<script setup lang="ts">
defineProps<{ value: boolean }>()
</script>

<template>
  <b class="truth" :class="value ? 'yes' : 'no'"><BaseIcon :name="value ? 'check' : 'close'" />{{ value }}</b>
</template>
