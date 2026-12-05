import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setupStore } from '../../../store/store'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { productsResponse } from '../../../test-utils/fixtures/products'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { productsLoader } from '../products'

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

  return (query = '', category?: string) => {
    const path = category ? `/products/${category}` : '/products'
    const request = new Request(`http://localhost${path}${query}`)
    const url = new URL(request.url)
    const params = { productOrCategory: category }
    return productsLoader({
      context,
      request,
      params,
      url,
      pattern: '/products/:productOrCategory?/:colorId?',
    })
  }
}

// Przekierowanie i 404 loader zgłasza wyjątkiem
const thrown = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    return error
  }
  throw new Error('Nothing was thrown')
}
const location = async (promise: Promise<unknown>) =>
  ((await thrown(promise)) as Response).headers.get('Location')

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
    // Strona 2 musi istnieć, inaczej loader wróci na pierwszą
    const pagination = { page: 2, pageSize: 10, pageCount: 3, total: 21 }
    api.replyWith({
      status: 200,
      data: { ...productsResponse, meta: { ...productsResponse.meta, pagination } },
    })
    const query = '?search=sofa&company=Artifex&order=high&price=50000&shipping=on&page=2'

    const result = await load(query, 'Sofas')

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

  it('asks again without a company that the API does not list, keeping the category', async () => {
    const load = setup()

    const result = await load('?company=Nope&search=bed', 'Sofas')

    expect(api.requests).toHaveLength(2)
    expect(sent()).toMatchObject({ company: 'all', category: 'Sofas', search: 'bed' })
    expect(result.filters).toMatchObject({ company: 'all', category: 'Sofas' })
  })

  it.each(['Nope', 'sofas'])('answers 404 for the unknown category "%s"', async (category) => {
    const load = setup()

    await expect(load('', category)).rejects.toMatchObject({ init: { status: 404 } })
  })

  // Tak adresy wysyła formularz filtrów (GET) i takie zostały w zakładkach
  it.each([
    ['?category=Sofas', '/products/Sofas'],
    ['?category=Sofas&search=bed&page=2', '/products/Sofas?search=bed&page=2'],
    ['?search=bed&category=all', '/products?search=bed'],
    ['?category=', '/products'],
    ['?category=Home%20Office', '/products/Home%20Office'],
  ])('moves the category of %s into the path', async (query, expected) => {
    await expect(location(setup()(query))).resolves.toBe(expected)
    expect(api.requests).toHaveLength(0)
  })

  it('lets the category of the parameter replace the one of the path', async () => {
    await expect(location(setup()('?category=Chairs', 'Sofas'))).resolves.toBe('/products/Chairs')
  })

  it('has no separate address for all products', async () => {
    await expect(location(setup()('?page=2', 'all'))).resolves.toBe('/products?page=2')
  })

  it('goes back to the first page when the address asks for one that does not exist', async () => {
    const load = setup()
    const pagination = { page: 99, pageSize: 10, pageCount: 3, total: 21 }
    api.replyWith({
      status: 200,
      data: { data: [], meta: { ...productsResponse.meta, pagination } },
    })

    const result = await load('?page=99')

    expect(api.requests.map((request) => request.params.page)).toEqual([99, 1])
    expect(result.filters.page).toBe(1)
  })

  it('does not ask again when nothing matches at all', async () => {
    const pagination = { page: 2, pageSize: 10, pageCount: 0, total: 0 }
    api.replyWith({
      status: 200,
      data: { data: [], meta: { ...productsResponse.meta, pagination } },
    })

    await setup()('?page=2')

    expect(api.requests).toHaveLength(1)
  })

  it('answers from the cache the second time', async () => {
    const load = setup()
    await load('', 'Sofas')

    await load('', 'Sofas')

    expect(api.requests).toHaveLength(1)
  })

  it('throws when the request fails', async () => {
    api.replyWith({ status: 500 })

    await expect(setup()()).rejects.toMatchObject({ status: 500 })
  })
})
