import { describe, expect, it } from 'vitest'
import {
  amountChanged,
  cartCleared,
  cartLoaded,
  itemAdded,
  itemRemoved,
  selectCartItems,
  selectCartTotals,
} from '../cartSlice'
import { setupStore } from '../store'

const sofa = {
  productID: 7,
  title: 'Sofa',
  company: 'Luxora',
  image: 'sofa.jpg',
  price: '12999',
  productColor: '#FF5733',
  amount: 2,
}

const storeWith = (...items: (typeof sofa)[]) => {
  const store = setupStore()
  items.forEach((item) => store.dispatch(itemAdded(item)))
  return store
}

const amounts = (store: ReturnType<typeof setupStore>) =>
  selectCartItems(store.getState()).map((item) => item.amount)

describe('itemAdded', () => {
  it('adds a line identified by product and color', () => {
    const store = storeWith(sofa)

    expect(selectCartItems(store.getState())).toEqual([{ ...sofa, cartID: '7#FF5733' }])
  })

  it('merges the same product in the same color', () => {
    expect(amounts(storeWith(sofa, { ...sofa, amount: 3 }))).toEqual([5])
  })

  // Pozycje zapisane wcześniej nie mają numeru koloru; ponowne dodanie go uzupełnia
  it('fills in a missing color number and keeps a known one', () => {
    const numbers = (...items: (typeof sofa & { colorId?: number })[]) =>
      selectCartItems(storeWith(...items).getState()).map((item) => item.colorId)

    expect(numbers(sofa, { ...sofa, colorId: 3 })).toEqual([3])
    expect(numbers({ ...sofa, colorId: 3 }, sofa)).toEqual([3])
  })

  it('keeps another color or product on its own line', () => {
    const store = storeWith(sofa, { ...sofa, productColor: '#000000' }, { ...sofa, productID: 8 })

    expect(selectCartItems(store.getState()).map((item) => item.cartID)).toEqual([
      '7#FF5733',
      '7#000000',
      '8#FF5733',
    ])
  })

  it('caps a merged line at 12', () => {
    expect(amounts(storeWith({ ...sofa, amount: 10 }, { ...sofa, amount: 5 }))).toEqual([12])
  })

  it('caps a new line at 12', () => {
    expect(amounts(storeWith({ ...sofa, amount: 20 }))).toEqual([12])
  })

  it.each([0, -1, 1.5, NaN])('ignores the amount %j', (amount) => {
    expect(amounts(storeWith({ ...sofa, amount }))).toEqual([])
    expect(amounts(storeWith(sofa, { ...sofa, amount }))).toEqual([2])
  })
})

describe('amountChanged', () => {
  const change = (amount: number, cartID = '7#FF5733') => {
    const store = storeWith(sofa)
    store.dispatch(amountChanged({ cartID, amount }))
    return amounts(store)
  }

  it('sets the amount of a line', () => {
    expect(change(1)).toEqual([1])
    expect(change(12)).toEqual([12])
  })

  it('caps the amount at 12', () => {
    expect(change(13)).toEqual([12])
  })

  it.each([0, -1, 1.5, NaN])('ignores the amount %j', (amount) => {
    expect(change(amount)).toEqual([2])
  })

  it('ignores an unknown line', () => {
    expect(change(5, 'missing')).toEqual([2])
  })
})

describe('removing and loading', () => {
  it('removes one line', () => {
    const store = storeWith(sofa, { ...sofa, productID: 8 })

    store.dispatch(itemRemoved('7#FF5733'))

    expect(selectCartItems(store.getState()).map((item) => item.cartID)).toEqual(['8#FF5733'])
  })

  it('clears the cart', () => {
    const store = storeWith(sofa)

    store.dispatch(cartCleared())

    expect(selectCartItems(store.getState())).toEqual([])
  })

  it('replaces the lines with the loaded ones', () => {
    const store = storeWith(sofa)
    const loaded = [{ ...sofa, productID: 9, cartID: '9#FF5733' }]

    store.dispatch(cartLoaded(loaded))

    expect(selectCartItems(store.getState())).toEqual(loaded)
  })
})

describe('selectCartTotals', () => {
  it('derives the totals from the lines', () => {
    const store = storeWith(sofa)

    expect(selectCartTotals(store.getState())).toEqual({
      numItemsInCart: 2,
      subtotal: 25998,
      shipping: 0,
      tax: 2600,
      orderTotal: 28598,
    })
  })

  // Nowy obiekt przy każdym odczycie powodowałby zbędne renderowanie komponentów
  it('returns the same object while the lines do not change', () => {
    const store = storeWith(sofa)

    expect(selectCartTotals(store.getState())).toBe(selectCartTotals(store.getState()))
  })

  it('does not store the totals', () => {
    expect(storeWith(sofa).getState().cart).toEqual({ items: expect.any(Array) })
  })
})
