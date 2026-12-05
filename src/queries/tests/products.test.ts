import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { productsResponse } from '../../test-utils/fixtures/products'
import { createTestQueryClient } from '../../test-utils/renderWithProviders'
import { parseProductFilters } from '../../utils/productFilters'
import { featuredProductsQuery, productQuery, productsListQuery } from '../products'

const FIVE_MINUTES = 5 * 60 * 1000

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
})

afterEach(() => {
  api.restore()
  vi.useRealTimers()
})

const filters = (query = '') => parseProductFilters(new URLSearchParams(query))

describe('product query options', () => {
  it('use the keys and the freshness from the spec', () => {
    expect(featuredProductsQuery().queryKey).toEqual(['products', 'featured'])
    expect(productsListQuery(filters()).queryKey).toEqual(['products', 'list', filters()])
    expect(productQuery(7).queryKey).toEqual(['products', 'detail', 7])

    for (const options of [
      featuredProductsQuery(),
      productsListQuery(filters()),
      productQuery(7),
    ]) {
      expect(options.staleTime).toBe(FIVE_MINUTES)
    }
  })

  it('load the matching endpoint with an abort signal', async () => {
    const client = createTestQueryClient()

    await expect(client.query(featuredProductsQuery())).resolves.toEqual(productsResponse)
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products?featured=true`)

    await client.query(productsListQuery(filters('page=2')))
    expect(new URL(api.lastUrl()).searchParams.get('page')).toBe('2')

    await client.query(productQuery(7))
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products/7`)

    expect(api.requests.every((request) => request.signal)).toBe(true)
  })
})

describe('product cache', () => {
  it('makes no request for a second read', async () => {
    const client = createTestQueryClient()
    await client.query(productsListQuery(filters('category=Sofas')))

    await client.query(productsListQuery(filters('category=Sofas')))

    expect(api.requests).toHaveLength(1)
  })

  it('caches every set of filters separately', async () => {
    const client = createTestQueryClient()
    await client.query(productsListQuery(filters()))

    await client.query(productsListQuery(filters('page=2')))

    expect(api.requests).toHaveLength(2)
  })

  it('reads again after invalidation', async () => {
    const client = createTestQueryClient()
    await client.query(featuredProductsQuery())

    await client.invalidateQueries({ queryKey: featuredProductsQuery().queryKey })
    await client.query(featuredProductsQuery())

    expect(api.requests).toHaveLength(2)
  })

  it('reads again only after five minutes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const client = createTestQueryClient()
    await client.query(featuredProductsQuery())
    const loadedAt = Date.now()

    vi.setSystemTime(loadedAt + FIVE_MINUTES - 1)
    await client.query(featuredProductsQuery())
    expect(api.requests).toHaveLength(1)

    vi.setSystemTime(loadedAt + FIVE_MINUTES)
    await client.query(featuredProductsQuery())
    expect(api.requests).toHaveLength(2)
  })
})
