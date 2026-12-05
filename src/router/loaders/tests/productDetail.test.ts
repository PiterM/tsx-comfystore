import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../../config'
import { setupStore } from '../../../store/store'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { sofa } from '../../../test-utils/fixtures/products'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { productDetailLoader } from '../productDetail'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: { data: sofa } })
})

afterEach(() => {
  api.restore()
})

const setup = () => {
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store: setupStore(), queryClient })()

  return async (productId: string) => {
    const request = new Request(`http://localhost/products/${productId}`)
    const url = new URL(request.url)
    const params = { productOrCategory: productId }
    return productDetailLoader({
      context,
      request,
      params,
      url,
      pattern: '/products/:productOrCategory?/:colorId?',
    })
  }
}

describe('product detail loader', () => {
  it('loads the product of the address and keeps it cached', async () => {
    const load = setup()

    await expect(load('1')).resolves.toEqual(sofa)
    await load('1')

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products/1`)
    expect(api.requests).toHaveLength(1)
  })

  it.each(['abc', '0', '-1', '1.5', '1e3', '9007199254740993'])(
    'answers 404 for the id %j without asking the API',
    async (id) => {
      await expect(setup()(id)).rejects.toMatchObject({ init: { status: 404 } })
      expect(api.requests).toHaveLength(0)
    }
  )

  it('passes on the 404 of an unknown product', async () => {
    api.replyWith({ status: 404 })

    await expect(setup()('999')).rejects.toMatchObject({ status: 404 })
  })
})
