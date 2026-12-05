import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ordersKeys } from '../../../queries/orders'
import { setupStore } from '../../../store/store'
import { loginSucceeded, selectToken, selectUser } from '../../../store/userSlice'
import { user } from '../../../test-utils/fixtures/auth'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { logoutAction } from '../logout'

beforeEach(() => {
  vi.spyOn(toast, 'success')
})

afterEach(() => {
  vi.restoreAllMocks()
})

const setup = () => {
  const store = setupStore()
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store, queryClient })()

  const logout = () => {
    const request = new Request('http://localhost/logout', { method: 'POST' })
    const url = new URL(request.url)
    return logoutAction({ context, request, params: {}, url, pattern: '/logout' })
  }

  return { store, queryClient, logout }
}

describe('logout action', () => {
  it('ends the session, drops the cached orders and goes home', async () => {
    const { store, queryClient, logout } = setup()
    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
    queryClient.setQueryData([...ordersKeys.user(user.id), 1], { data: [] })
    queryClient.setQueryData(['products', 'featured'], { data: [] })

    const result = await logout()

    expect(selectUser(store.getState())).toBeNull()
    expect(selectToken(store.getState())).toBeNull()
    expect(queryClient.getQueriesData({ queryKey: ordersKeys.all })).toEqual([])
    expect(queryClient.getQueryData(['products', 'featured'])).toBeDefined()
    expect(result.headers.get('Location')).toBe('/')
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('You are now logged out')
  })

  it('only goes home when nobody is logged in', async () => {
    const result = await setup().logout()

    expect(result.headers.get('Location')).toBe('/')
    expect(toast.success).not.toHaveBeenCalled()
  })
})
