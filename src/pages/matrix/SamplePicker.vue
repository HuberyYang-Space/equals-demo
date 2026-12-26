<script setup lang="ts">
import type { SampleId } from '~/data/samples'
import { SAMPLES } from '~/core/operand'
import { literal } from '~/core/presentation'
import { DEFAULT_SAMPLE_IDS } from '~/data/samples'

const props = defineProps<{ ids: readonly SampleId[] }>()
defineEmits<{ apply: [ids: SampleId[]], dismiss: [] }>()
const draft = ref(new Set(props.ids))
function toggle(id: SampleId) {
  if (draft.value.has(id))
    draft.value.delete(id)
  else draft.value.add(id)
}
</script>

<template>
  <BaseDialog :title="`矩阵样本 · ${draft.size}`" @dismiss="$emit('dismiss')">
    <p>至少选两个值，横纵轴共用样本。Booleanₒ 表示 new Boolean(false)。</p>
    <template v-for="(group, i) in [SAMPLES.slice(0, 16), SAMPLES.slice(16)]" :key="i">
      <h3 v-if="i">
        扩展样本
      </h3>
      <div class="choices">
        <button
          v-for="o in group"
          :key="o.id"
          class="btn"
          :class="{ on: draft.has(o.id) }"
          :aria-pressed="draft.has(o.id)"
          @click="toggle(o.id)"
        >
          {{ literal(o.value) }}
        </button>
      </div>
    </template>
    <div class="actions">
      <button class="btn" @click="draft = new Set(DEFAULT_SAMPLE_IDS)">
        恢复默认
      </button>
      <button
        class="btn primary"
        :disabled="draft.size < 2"
        @click="
          $emit(
            'apply',
            SAMPLES.map((o) => o.id).filter((id) => draft.has(id)),
          )
        "
      >
        应用 {{ draft.size }} 项
      </button>
    </div>
  </BaseDialog>
</template>
