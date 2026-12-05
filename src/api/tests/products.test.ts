import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { parseProductFilters } from '../../utils/productFilters'
import { getFeaturedProducts, getProduct, getProducts } from '../products'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: { data: 'body' } })
})

afterEach(() => api.restore())

const filters = (query = '') => parseProductFilters(new URLSearchParams(query))

describe('products API', () => {
  it('requests the featured products and returns the response body', async () => {
    await expect(getFeaturedProducts()).resolves.toEqual({ data: 'body' })

    expect(api.lastRequest().method).toBe('get')
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products?featured=true`)
  })

  it('sends every filter, with the price in cents', async () => {
    await getProducts(
      filters('search=sofa&company=Luxora&category=Sofas&order=high&price=50000&shipping=on&page=2')
    )

    const url = new URL(api.lastUrl())
    expect(url.pathname).toBe('/api/products')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      search: 'sofa',
      company: 'Luxora',
      category: 'Sofas',
      order: 'high',
      price: '50000',
      shipping: 'on',
      page: '2',
    })
  })

  // API filtruje po "shipping" przy dowolnej wartości, także "off" czy "false"
  it('omits shipping when it is not selected', async () => {
    await getProducts(filters())

    expect(new URL(api.lastUrl()).searchParams.has('shipping')).toBe(false)
  })

  it('requests one product', async () => {
    await expect(getProduct(7)).resolves.toEqual({ data: 'body' })

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products/7`)
  })

  it.each([
    ['getFeaturedProducts', (signal: AbortSignal) => getFeaturedProducts(signal)],
    ['getProducts', (signal: AbortSignal) => getProducts(filters(), signal)],
    ['getProduct', (signal: AbortSignal) => getProduct(7, signal)],
  ])('%s forwards the abort signal', async (_name, call) => {
    const { signal } = new AbortController()

    await call(signal)

    expect(api.lastRequest().signal).toBe(signal)
  })
})
