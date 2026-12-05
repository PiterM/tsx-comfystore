import { describe, expect, it } from 'vitest'
import { calculateCartTotals, calculateLineTotal } from '../cartTotals'

const empty = { numItemsInCart: 0, subtotal: 0, shipping: 0, tax: 0, orderTotal: 0 }

describe('calculateCartTotals', () => {
  it('returns zeros for an empty cart', () => {
    expect(calculateCartTotals([])).toEqual(empty)
  })

  it('sums price times amount and adds 10% tax rounded to a cent', () => {
    const items = [
      { price: '24993', amount: 3 },
      { price: '0', amount: 1 },
    ]

    expect(calculateCartTotals(items)).toEqual({
      numItemsInCart: 4,
      subtotal: 74979,
      shipping: 0,
      tax: 7498,
      orderTotal: 82477,
    })
  })

  it('rounds half a cent of tax up', () => {
    expect(calculateCartTotals([{ price: '5', amount: 1 }]).tax).toBe(1)
  })

  it.each([
    { price: 'abc', amount: 1 },
    { price: '12.5', amount: 1 },
    { price: '100', amount: 0 },
    { price: '100', amount: -2 },
    { price: '100', amount: 1.5 },
    { price: '100', amount: NaN },
  ])('skips the invalid line %j', (item) => {
    expect(calculateCartTotals([item])).toEqual(empty)
  })
})

describe('calculateLineTotal', () => {
  it('multiplies the price in cents by the amount', () => {
    expect(calculateLineTotal({ price: '4599', amount: 3 })).toBe(13797)
  })

  it('counts a broken price as nothing', () => {
    expect(calculateLineTotal({ price: 'free', amount: 3 })).toBe(0)
  })
})
