import { describe, expect, it } from 'vitest'
import { formatProductCount } from '../formatProductCount'

describe('formatProductCount', () => {
  it.each([
    [0, '0 product'],
    [1, '1 product'],
    [2, '2 products'],
    [21, '21 products'],
  ])('describes %i', (count, expected) => {
    expect(formatProductCount(count)).toBe(expected)
  })

  it.each([-1, 1.5, NaN])('treats %j as no products', (count) => {
    expect(formatProductCount(count)).toBe('0 product')
  })
})
