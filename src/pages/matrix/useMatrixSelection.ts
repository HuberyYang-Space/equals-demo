import type { Ref } from 'vue'
import type { SampleId } from '~/data/samples'

// 跨页面只记样本标识，刷新后恢复默认选格。偏好修改后按标识重新定位。
let previous: { x: SampleId, y: SampleId, locked: boolean } = { x: 'empty-array', y: 'false', locked: true }
export function useMatrixSelection(ids: Readonly<Ref<readonly SampleId[]>>) {
  const x = ids.value.indexOf(previous.x)
  const y = ids.value.indexOf(previous.y)
  const position = shallowRef({ x: x < 0 ? 0 : x, y: y < 0 ? 1 : y })
  const locked = ref(previous.locked)
  onBeforeUnmount(() => {
    previous = { x: ids.value[position.value.x], y: ids.value[position.value.y], locked: locked.value }
  })
  return { position, locked }
}
