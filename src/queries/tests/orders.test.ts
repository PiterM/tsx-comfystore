import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { ordersResponse } from '../../test-utils/fixtures/orders'
import { createTestQueryClient } from '../../test-utils/renderWithProviders'
import { ordersKeys, ordersQuery } from '../orders'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: ordersResponse })
})

afterEach(() => api.restore())

describe('order queries', () => {
  it('use a key per user and page, fresh for one minute', () => {
    expect(ordersQuery(1, 2).queryKey).toEqual(['orders', 1, 2])
    expect(ordersQuery(1, 2).staleTime).toBe(60_000)
  })

  it('load the requested page with an abort signal', async () => {
    await expect(createTestQueryClient().query(ordersQuery(1, 2))).resolves.toEqual(ordersResponse)

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/orders?page=2`)
    expect(api.lastRequest().signal).toBeDefined()
  })

  it('never share cached orders between users', async () => {
    const client = createTestQueryClient()
    await client.query(ordersQuery(1, 1))

    await client.query(ordersQuery(2, 1))

    expect(api.requests).toHaveLength(2)
  })

  it('can invalidate every page of one user only', async () => {
    const client = createTestQueryClient()
    await client.query(ordersQuery(1, 1))
    await client.query(ordersQuery(1, 2))
    await client.query(ordersQuery(2, 1))

    await client.invalidateQueries({ queryKey: ordersKeys.user(1) })
    await client.query(ordersQuery(1, 1))
    await client.query(ordersQuery(1, 2))
    await client.query(ordersQuery(2, 1))

    expect(api.requests).toHaveLength(5)
  })

  it('can remove the orders of all users and keep other data', () => {
    const client = createTestQueryClient()
    client.setQueryData(ordersQuery(1, 1).queryKey, ordersResponse)
    client.setQueryData(ordersQuery(2, 1).queryKey, ordersResponse)
    client.setQueryData(['products', 'featured'], 'products')

    client.removeQueries({ queryKey: ordersKeys.all })

    expect(
      client
        .getQueryCache()
        .getAll()
        .map((query) => query.queryKey)
    ).toEqual([['products', 'featured']])
  })
})
