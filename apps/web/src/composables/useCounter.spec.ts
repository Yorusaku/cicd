import { describe, expect, it } from 'vitest'

import { useCounter } from './useCounter'

describe('useCounter', () => {
  it('默认从 0 开始', () => {
    const { count } = useCounter()

    expect(count.value).toBe(0)
  })

  it('increase 累加计数', () => {
    const { count, increase } = useCounter()

    increase()

    expect(count.value).toBe(1)
  })

  it('double 跟随 count 变化', () => {
    const { double, increase } = useCounter(2)

    increase()

    expect(double.value).toBe(6)
  })
})
