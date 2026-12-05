import { describe, expect, it } from 'vitest'
import { isValidAmount } from '../isValidAmount'

describe('isValidAmount', () => {
  it.each([1, 12, 500])('accepts %d without a limit', (amount) => {
    expect(isValidAmount(amount)).toBe(true)
  })

  it.each([0, -1, 1.5, NaN, Infinity])('rejects %d', (amount) => {
    expect(isValidAmount(amount)).toBe(false)
  })

  it('rejects more than the limit', () => {
    expect(isValidAmount(10, 10)).toBe(true)
    expect(isValidAmount(11, 10)).toBe(false)
  })
})
