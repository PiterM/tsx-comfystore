import { describe, expect, it } from 'vitest'
import { setupStore } from '../store'
import {
  layoutChanged,
  loggedOut,
  loginSucceeded,
  preferencesLoaded,
  selectProductsLayout,
  selectTheme,
  selectToken,
  selectUser,
  themeToggled,
} from '../userSlice'

const user = { id: 1, username: 'jane', email: 'jane@example.com' }

describe('userSlice', () => {
  it('starts logged out, with the light theme and the grid layout', () => {
    const state = setupStore().getState()

    expect(selectUser(state)).toBeNull()
    expect(selectToken(state)).toBeNull()
    expect(selectTheme(state)).toBe('light')
    expect(selectProductsLayout(state)).toBe('grid')
  })

  it('stores the session on login', () => {
    const store = setupStore()

    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))

    expect(selectUser(store.getState())).toEqual(user)
    expect(selectToken(store.getState())).toBe('fake-token')
  })

  it('keeps only the known user fields from the API response', () => {
    const store = setupStore()
    const apiUser = { ...user, provider: 'local', confirmed: true, blocked: false }

    store.dispatch(loginSucceeded({ user: apiUser, token: 'fake-token' }))

    expect(selectUser(store.getState())).toStrictEqual(user)
  })

  it('removes the session on logout and leaves the preferences', () => {
    const store = setupStore()
    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
    store.dispatch(themeToggled())
    store.dispatch(layoutChanged('list'))

    store.dispatch(loggedOut())

    expect(selectUser(store.getState())).toBeNull()
    expect(selectToken(store.getState())).toBeNull()
    expect(selectTheme(store.getState())).toBe('dark')
    expect(selectProductsLayout(store.getState())).toBe('list')
  })

  it('toggles the theme both ways', () => {
    const store = setupStore()

    store.dispatch(themeToggled())
    expect(selectTheme(store.getState())).toBe('dark')

    store.dispatch(themeToggled())
    expect(selectTheme(store.getState())).toBe('light')
  })

  it('loads stored preferences without touching the session', () => {
    const store = setupStore()
    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))

    store.dispatch(preferencesLoaded({ theme: 'dark', productsLayout: 'list' }))

    expect(selectTheme(store.getState())).toBe('dark')
    expect(selectProductsLayout(store.getState())).toBe('list')
    expect(selectUser(store.getState())).toEqual(user)
  })

  it('changes the products layout', () => {
    const store = setupStore()

    store.dispatch(layoutChanged('list'))
    expect(selectProductsLayout(store.getState())).toBe('list')

    store.dispatch(layoutChanged('grid'))
    expect(selectProductsLayout(store.getState())).toBe('grid')
  })
})
