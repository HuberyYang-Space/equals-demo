// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { compare } from '~/core/compare'
import { getSample } from '~/core/operand'
import OperandEditor from './OperandEditor.vue'

it('预览切换类型，拒绝表达式，取消不提交', async () => {
  const comparison = compare(getSample('one'), getSample('one'))
  const wrapper = mount(OperandEditor, {
    props: { side: 'left', comparison, manual: true, compact: true, mode: 'strict' },
  })
  const input = wrapper.get('input')
  for (const [raw, kind] of [
    ['1', 'Number'],
    ['"1"', 'String'],
    ['1n', 'BigInt'],
  ]) {
    await input.setValue(raw)
    expect(wrapper.get('.kind7').text()).toBe(kind)
    expect(wrapper.get('.preview7 .fact7').text()).toContain(raw === '1' ? 'true' : 'false')
  }
  await input.setValue('alert(1)')
  expect(wrapper.get('.primary').attributes('disabled')).toBeDefined()
  await wrapper.get('.foot7 button').trigger('click')
  expect(wrapper.emitted('dismiss')).toHaveLength(1)
  expect(wrapper.emitted('apply')).toBeUndefined()
  wrapper.unmount()
})
