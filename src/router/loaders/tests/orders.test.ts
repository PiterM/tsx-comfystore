import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ordersKeys } from '../../../queries/orders'
import { setupStore } from '../../../store/store'
import { loginSucceeded } from '../../../store/userSlice'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { user } from '../../../test-utils/fixtures/auth'
import { ordersPageOf } from '../../../test-utils/fixtures/orders'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { ordersLoader } from '../orders'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: ordersPageOf(2, { pageCount: 3, total: 22 }) })
})

afterEach(() => {
  api.restore()
})

const setup = () => {
  const store = setupStore()
  store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store, queryClient })()

  const load = (query = '') => {
    const request = new Request(`http://localhost/orders${query}`)
    const url = new URL(request.url)
    return ordersLoader({ context, request, params: {}, url, pattern: '/orders' })
  }
  return { load, queryClient }
}

const sentPages = () => api.requests.map((request) => (request.params as { page: number }).page)

describe('orders loader', () => {
  it.each([
    ['', 1],
    ['?page=3', 3],
    ['?page=0', 1],
    ['?page=-2', 1],
    ['?page=abc', 1],
    ['?page=1.5', 1],
  ])('asks for the page in %j', async (query, page) => {
    await setup().load(query)

    expect(sentPages()).toEqual([page])
  })

  it('returns the response of the API', async () => {
    await expect(setup().load()).resolves.toEqual(ordersPageOf(2, { pageCount: 3, total: 22 }))
  })

  it('goes back to the first page when the address is past the last one', async () => {
    await setup().load('?page=9')

    expect(sentPages()).toEqual([9, 1])
  })

  it('does not ask twice when there are no orders', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(0, { pageCount: 0 }) })

    await setup().load('?page=9')

    expect(sentPages()).toEqual([9])
  })

  it('keeps the orders of a user in the cache', async () => {
    const { load, queryClient } = setup()

    await load()
    await load()

    expect(api.requests).toHaveLength(1)
    expect(queryClient.getQueryData([...ordersKeys.user(user.id), 1])).toBeDefined()
  })

  // Tak robi akcja płatności: nowe zamówienie ma być widać od razu
  it('asks again after the orders are invalidated', async () => {
    const { load, queryClient } = setup()
    await load()

    await queryClient.invalidateQueries({ queryKey: ordersKeys.user(user.id) })
    api.replyWith({ status: 200, data: ordersPageOf(3) })

    await expect(load()).resolves.toEqual(ordersPageOf(3))
  })

  it.each([401, 500])('leaves the error %i to the route', async (status) => {
    api.replyWith({ status })

    await expect(setup().load()).rejects.toMatchObject({ status })
  })
})
