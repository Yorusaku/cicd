import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BaseButton from './BaseButton.vue'

describe('BaseButton', () => {
  it('渲染传入的文案', () => {
    const wrapper = mount(BaseButton, { props: { label: '提交' } })

    expect(wrapper.text()).toBe('提交')
  })

  it('点击时触发 click 事件', async () => {
    const wrapper = mount(BaseButton, { props: { label: '提交' } })

    await wrapper.trigger('click')

    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('disabled 时不触发 click', async () => {
    const wrapper = mount(BaseButton, { props: { label: '提交', disabled: true } })

    await wrapper.trigger('click')

    expect(wrapper.emitted('click')).toBeUndefined()
  })
})
