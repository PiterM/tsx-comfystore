import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { amountChanged, cartCleared, itemAdded, itemRemoved, selectCartItems } from '../cartSlice'
import { setupPersistentStore } from '../persistence'
import type { AppStore } from '../store'
import {
  layoutChanged,
  loggedOut,
  loginSucceeded,
  selectProductsLayout,
  selectTheme,
  selectToken,
  selectUser,
  themeToggled,
} from '../userSlice'

const jane = { id: 1, username: 'jane', email: 'jane@example.com' }
const john = { id: 2, username: 'john', email: 'john@example.com' }

const sofa = {
  productID: 7,
  title: 'Sofa',
  company: 'Luxora',
  image: 'sofa.jpg',
  price: '12999',
  productColor: '#FF5733',
  amount: 2,
}
const chair = { ...sofa, productID: 8, title: 'Chair' }
const lamp = { ...sofa, productID: 9, title: 'Lamp' }

const line = (item: typeof sofa) => ({ ...item, cartID: `${item.productID}${item.productColor}` })

const login = (store: AppStore, user = jane) =>
  store.dispatch(loginSucceeded({ user, token: `fake-token-${user.id}` }))

const titles = (store: AppStore) => selectCartItems(store.getState()).map((item) => item.title)

const stored = (key: string): unknown => JSON.parse(localStorage.getItem(`comfystore:${key}`)!)

const seed = (key: string, value: unknown) =>
  localStorage.setItem(`comfystore:${key}`, JSON.stringify(value))

const preferSystemDark = () =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-color-scheme: dark)',
  }))

beforeEach(() => localStorage.clear())

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('starting the store', () => {
  it('uses the defaults and writes nothing without stored data', () => {
    const state = setupPersistentStore().getState()

    expect(selectUser(state)).toBeNull()
    expect(selectToken(state)).toBeNull()
    expect(selectTheme(state)).toBe('light')
    expect(selectProductsLayout(state)).toBe('grid')
    expect(selectCartItems(state)).toEqual([])
    expect(localStorage).toHaveLength(0)
  })

  it('follows the system theme without a stored preference', () => {
    preferSystemDark()

    expect(selectTheme(setupPersistentStore().getState())).toBe('dark')
  })

  it('prefers the stored theme over the system one', () => {
    preferSystemDark()
    seed('preferences', { anonymous: { theme: 'light', productsLayout: 'grid' } })

    expect(selectTheme(setupPersistentStore().getState())).toBe('light')
  })

  it('restores the anonymous cart and preferences', () => {
    const first = setupPersistentStore()
    first.dispatch(itemAdded(sofa))
    first.dispatch(themeToggled())
    first.dispatch(layoutChanged('list'))

    const state = setupPersistentStore().getState()

    expect(selectCartItems(state)).toEqual([line(sofa)])
    expect(selectTheme(state)).toBe('dark')
    expect(selectProductsLayout(state)).toBe('list')
  })

  it('restores the session with that user’s cart and preferences', () => {
    const first = setupPersistentStore()
    login(first)
    first.dispatch(itemAdded(sofa))
    first.dispatch(themeToggled())

    const state = setupPersistentStore().getState()

    expect(selectUser(state)).toEqual(jane)
    expect(selectToken(state)).toBe('fake-token-1')
    expect(selectCartItems(state)).toEqual([line(sofa)])
    expect(selectTheme(state)).toBe('dark')
  })
})

describe('writing', () => {
  it('uses one key per kind of data, grouped by owner', () => {
    const store = setupPersistentStore()
    store.dispatch(itemAdded(sofa))
    login(store)
    store.dispatch(layoutChanged('list'))

    expect(stored('session')).toEqual({ user: jane, token: 'fake-token-1' })
    expect(stored('carts')).toEqual({ '1': [line(sofa)], anonymous: [] })
    expect(stored('preferences')).toEqual({ '1': { theme: 'light', productsLayout: 'list' } })
  })

  it('saves every cart change', () => {
    const store = setupPersistentStore()
    const cart = () => stored('carts')
    store.dispatch(itemAdded(sofa))
    store.dispatch(itemAdded(chair))

    store.dispatch(amountChanged({ cartID: '7#FF5733', amount: 5 }))
    expect(cart()).toEqual({ anonymous: [line({ ...sofa, amount: 5 }), line(chair)] })

    store.dispatch(itemRemoved('7#FF5733'))
    expect(cart()).toEqual({ anonymous: [line(chair)] })

    store.dispatch(cartCleared())
    expect(cart()).toEqual({ anonymous: [] })
  })

  it('never stores a password', () => {
    const store = setupPersistentStore()
    const user = { ...jane, password: 'fake-password' }

    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))

    const everything = JSON.stringify({ ...localStorage })
    expect(everything).toContain('fake-token')
    expect(everything).not.toContain('fake-password')
  })
})

describe('login and logout', () => {
  it('moves the anonymous cart into the user’s cart', () => {
    seed('carts', { '1': [line({ ...sofa, amount: 10 }), line(chair)] })
    const store = setupPersistentStore()
    store.dispatch(itemAdded({ ...sofa, amount: 5 }))
    store.dispatch(itemAdded(lamp))

    login(store)

    expect(selectCartItems(store.getState())).toEqual([
      line({ ...sofa, amount: 12 }),
      line(chair),
      line(lamp),
    ])
    expect(stored('carts')).toMatchObject({ anonymous: [] })
  })

  it('switches to the anonymous cart and preferences on logout', () => {
    const store = setupPersistentStore()
    login(store)
    store.dispatch(itemAdded(sofa))
    store.dispatch(themeToggled())
    store.dispatch(layoutChanged('list'))

    store.dispatch(loggedOut())

    expect(localStorage.getItem('comfystore:session')).toBeNull()
    expect(titles(store)).toEqual([])
    expect(selectTheme(store.getState())).toBe('light')
    expect(selectProductsLayout(store.getState())).toBe('grid')
  })

  it('returns the cart and preferences on the next login', () => {
    const store = setupPersistentStore()
    login(store)
    store.dispatch(itemAdded(sofa))
    store.dispatch(themeToggled())
    store.dispatch(loggedOut())

    login(store)

    expect(titles(store)).toEqual(['Sofa'])
    expect(selectTheme(store.getState())).toBe('dark')
  })

  it('never gives one user the cart or preferences of another', () => {
    const store = setupPersistentStore()
    login(store, jane)
    store.dispatch(itemAdded(sofa))
    store.dispatch(layoutChanged('list'))
    store.dispatch(loggedOut())

    login(store, john)
    expect(titles(store)).toEqual([])
    expect(selectProductsLayout(store.getState())).toBe('grid')

    store.dispatch(itemAdded(chair))
    store.dispatch(loggedOut())
    login(store, jane)

    expect(titles(store)).toEqual(['Sofa'])
    expect(selectProductsLayout(store.getState())).toBe('list')
  })

  it('does not move a cart when another user logs in without a logout', () => {
    const store = setupPersistentStore()
    login(store, jane)
    store.dispatch(itemAdded(sofa))

    login(store, john)

    expect(titles(store)).toEqual([])
    expect(stored('carts')).toMatchObject({ '1': [line(sofa)], '2': [] })
  })

  it('does not double the cart when the same user logs in again', () => {
    const store = setupPersistentStore()
    login(store)
    store.dispatch(itemAdded(sofa))

    login(store)

    expect(selectCartItems(store.getState())).toEqual([line(sofa)])
  })

  it('lets a new user inherit the current preferences and keeps them', () => {
    const store = setupPersistentStore()
    store.dispatch(themeToggled())
    login(store)
    expect(selectTheme(store.getState())).toBe('dark')
    store.dispatch(loggedOut())
    store.dispatch(themeToggled())

    login(store)

    expect(selectTheme(store.getState())).toBe('dark')
  })

  it('keeps the anonymous cart when nobody was logged in', () => {
    const store = setupPersistentStore()
    store.dispatch(itemAdded(sofa))

    store.dispatch(loggedOut())

    expect(titles(store)).toEqual(['Sofa'])
  })
})

describe('broken or foreign data', () => {
  it('falls back to the defaults for corrupted JSON and can write again', () => {
    for (const key of ['session', 'preferences', 'carts']) {
      localStorage.setItem(`comfystore:${key}`, '{oops')
    }

    const store = setupPersistentStore()
    expect(selectUser(store.getState())).toBeNull()
    expect(selectTheme(store.getState())).toBe('light')
    expect(titles(store)).toEqual([])

    store.dispatch(itemAdded(sofa))
    expect(stored('carts')).toEqual({ anonymous: [line(sofa)] })
  })

  it.each([
    null,
    'text',
    [],
    { user: jane },
    { user: jane, token: '' },
    { user: jane, token: 5 },
    { token: 'fake-token' },
    { user: { ...jane, id: '1' }, token: 'fake-token' },
    { user: { id: 1, username: 'jane' }, token: 'fake-token' },
  ])('ignores the session %j and shows only the anonymous cart', (session) => {
    seed('session', session)
    seed('carts', { '1': [line(sofa)], anonymous: [line(chair)] })

    const store = setupPersistentStore()

    expect(selectUser(store.getState())).toBeNull()
    expect(selectToken(store.getState())).toBeNull()
    expect(titles(store)).toEqual(['Chair'])
  })

  it.each([
    null,
    [],
    { anonymous: null },
    { anonymous: { theme: 'blue', productsLayout: 'list' } },
    { anonymous: { theme: 'dark', productsLayout: 'table' } },
  ])('ignores the preferences %j', (preferences) => {
    seed('preferences', preferences)

    const state = setupPersistentStore().getState()

    expect(selectTheme(state)).toBe('light')
    expect(selectProductsLayout(state)).toBe('grid')
  })

  it.each([null, 'text', [], { anonymous: 'text' }, { anonymous: {} }])(
    'ignores the carts %j',
    (carts) => {
      seed('carts', carts)

      expect(titles(setupPersistentStore())).toEqual([])
    }
  )

  it.each([
    null,
    'text',
    {},
    { ...sofa, productID: '7' },
    { ...sofa, productID: 0 },
    { ...sofa, title: undefined },
    { ...sofa, company: 5 },
    { ...sofa, image: null },
    { ...sofa, price: 'free' },
    { ...sofa, price: 12999 },
    { ...sofa, productColor: '' },
    { ...sofa, amount: '2' },
    { ...sofa, amount: 0 },
    { ...sofa, amount: 1.5 },
  ])('drops the line %j and keeps the valid ones', (invalid) => {
    seed('carts', { anonymous: [invalid, line(chair)] })

    expect(titles(setupPersistentStore())).toEqual(['Chair'])
  })

  it('keeps the color number of a stored line', () => {
    seed('carts', { anonymous: [{ ...line(sofa), colorId: 3 }] })

    expect(selectCartItems(setupPersistentStore().getState())[0]?.colorId).toBe(3)
  })

  it.each(['3', 0, -1, 1.5, null])('drops a color number %j but keeps the line', (colorId) => {
    seed('carts', { anonymous: [{ ...line(sofa), colorId }] })

    expect(selectCartItems(setupPersistentStore().getState())).toStrictEqual([line(sofa)])
  })

  it('repairs identifiers, duplicates, amounts and extra fields of stored lines', () => {
    seed('carts', {
      anonymous: [
        { ...sofa, cartID: 'wrong', password: 'fake-password', amount: 8 },
        { ...sofa, amount: 8 },
      ],
    })

    const items = selectCartItems(setupPersistentStore().getState())

    expect(items).toStrictEqual([line({ ...sofa, amount: 12 })])
  })

  it('keeps working when the storage is unavailable', () => {
    const fail = () => {
      throw new DOMException('denied', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail)
    const consoleError = vi.spyOn(console, 'error')

    const store = setupPersistentStore()
    store.dispatch(itemAdded(sofa))
    login(store)
    store.dispatch(themeToggled())

    expect(selectUser(store.getState())).toEqual(jane)
    expect(selectTheme(store.getState())).toBe('dark')

    store.dispatch(loggedOut())
    expect(selectUser(store.getState())).toBeNull()
    expect(setItem).toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
  })
})
