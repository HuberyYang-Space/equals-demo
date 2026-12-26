import type { Mode } from '~/core/types'
import type { SampleId } from '~/data/samples'
import { isSampleId } from '~/core/operand'
import { RULES } from '~/core/types'
import { DEFAULT_SAMPLE_IDS } from '~/data/samples'

export function usePreferences() {
  const stored = useStorage<{ mode: Mode, ids: SampleId[] }>(
    'equals:matrix:v1',
    { mode: 'comprehensive', ids: [...DEFAULT_SAMPLE_IDS] },
    undefined,
    { writeDefaults: false, listenToStorageChanges: false },
  )
  const ids = computed(() => {
    const list = stored.value?.ids
    return Array.isArray(list) && list.length >= 2 && list.every(isSampleId) && new Set(list).size === list.length
      ? list
      : DEFAULT_SAMPLE_IDS
  })
  const modes: Mode[] = ['comprehensive', ...RULES]
  const mode = computed(() => (modes.includes(stored.value?.mode) ? stored.value.mode : 'comprehensive'))
  function apply(next: readonly SampleId[], rule: Mode) {
    stored.value = { mode: rule, ids: [...next] }
  }
  return { ids, modes, mode, apply }
}
