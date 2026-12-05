import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { apiClient, setTokenGetter } from '../api/client'
import { setupApp } from '../setupApp'
import { loggedOut, selectUser } from '../store/userSlice'
import { installFakeAdapter } from '../test-utils/fakeAdapter'
import { user } from '../test-utils/fixtures/auth'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  localStorage.clear()
  api = installFakeAdapter()
})

afterEach(() => {
  api.restore()
  setTokenGetter(() => null)
})

const storeSession = () =>
  localStorage.setItem('comfystore:session', JSON.stringify({ user, token: 'fake-token' }))

describe('setupApp', () => {
  it('restores the stored session', () => {
    storeSession()

    expect(selectUser(setupApp().store.getState())).toEqual(user)
  })

  it('gives the API client the token of the current session', async () => {
    storeSession()
    const { store } = setupApp()

    await apiClient.get('/orders')
    expect(api.lastRequest().headers.Authorization).toBe('Bearer fake-token')

    store.dispatch(loggedOut())
    await apiClient.get('/orders')
    expect(api.lastRequest().headers.Authorization).toBeUndefined()
  })

  it('creates a query client with the application rules', () => {
    expect(setupApp().queryClient.getDefaultOptions().queries?.networkMode).toBe('always')
  })
})
