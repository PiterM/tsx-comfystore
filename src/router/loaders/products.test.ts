import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setupStore } from '../../store/store'
import { installFakeAdapter } from '../../test/fakeAdapter'
import { productsResponse } from '../../test/fixtures/products'
import { createTestQueryClient } from '../../test/renderWithProviders'
import { createGetContext } from '../context'
import { productsLoader } from './products'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
})

afterEach(() => {
  api.restore()
})

const setup = () => {
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store: setupStore(), queryClient })()

  return (query = '') => {
    const request = new Request(`http://localhost/products${query}`)
    const url = new URL(request.url)
    return productsLoader({ context, request, params: {}, url, pattern: '/products' })
  }
}

const sent = (index = api.requests.length - 1) => {
  const request = api.requests[index]
  if (!request) throw new Error('No such request')
  return request.params as Record<string, unknown>
}

describe('products loader', () => {
  it('asks with the default filters without parameters', async () => {
    const load = setup()

    const result = await load()

    expect(result.products).toEqual(productsResponse)
    expect(sent()).toEqual({
      search: '',
      company: 'all',
      category: 'all',
      order: 'a-z',
      price: 100000,
      page: 1,
    })
  })

  it('sends the filters of the address, with the price in cents', async () => {
    const load = setup()
    const query =
      '?search=sofa&company=Artifex&category=Sofas&order=high&price=50000&shipping=on&page=2'

    const result = await load(query)

    expect(sent()).toEqual({
      search: 'sofa',
      company: 'Artifex',
      category: 'Sofas',
      order: 'high',
      price: 50000,
      shipping: 'on',
      page: 2,
    })
    expect(result.filters).toMatchObject({ company: 'Artifex', shipping: true })
  })

  it('falls back to the defaults for invalid values', async () => {
    const load = setup()

    await load('?order=hight&price=abc&page=-1&shipping=yes')

    expect(sent()).toMatchObject({ order: 'a-z', price: 100000, page: 1 })
    expect(sent()).not.toHaveProperty('shipping')
  })

  it('asks again without a company or category that the API does not list', async () => {
    const load = setup()

    const result = await load('?company=Nope&category=Sofas&search=bed')

    expect(api.requests).toHaveLength(2)
    expect(sent()).toMatchObject({ company: 'all', category: 'Sofas', search: 'bed' })
    expect(result.filters).toMatchObject({ company: 'all', category: 'Sofas' })

    await load('?category=sofas')
    expect(sent()).toMatchObject({ category: 'all' })
  })

  it('answers from the cache the second time', async () => {
    const load = setup()
    await load('?category=Sofas')

    await load('?category=Sofas')

    expect(api.requests).toHaveLength(1)
  })

  it('throws when the request fails', async () => {
    api.replyWith({ status: 500 })

    await expect(setup()()).rejects.toMatchObject({ status: 500 })
  })
})
