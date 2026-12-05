import { describe, expect, it } from 'vitest'
import { formatPrice, parseCents } from '../formatPrice'

describe('parseCents', () => {
  it('accepts non-negative integer cents as a number or a digit string', () => {
    expect(parseCents('3299')).toBe(3299)
    expect(parseCents(0)).toBe(0)
  })

  it.each(['', ' ', 'abc', '12.5', '-1', '1e3', 12.5, -1, NaN, Infinity, '9007199254740993'])(
    'rejects %j',
    (value) => {
      expect(parseCents(value)).toBeNull()
    }
  )
})

describe('formatPrice', () => {
  it.each([
    ['3299', '$32.99'],
    [123740, '$1,237.40'],
    [100000, '$1,000.00'],
    [0, '$0.00'],
  ])('formats %j cents as %s', (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected)
  })

  it('returns an empty string instead of a false price for invalid input', () => {
    expect(formatPrice('abc')).toBe('')
    expect(formatPrice(NaN)).toBe('')
  })
})
