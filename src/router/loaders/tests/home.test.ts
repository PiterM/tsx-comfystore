import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../../config'
import { setupStore } from '../../../store/store'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { productsResponse } from '../../../test-utils/fixtures/products'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { homeLoader } from '../home'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
})

afterEach(() => {
  api.restore()
})

const loaderArgs = () => {
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store: setupStore(), queryClient })()
  const request = new Request('http://localhost/')
  return { context, request, params: {}, url: new URL(request.url), pattern: '/' }
}

describe('home loader', () => {
  it('loads the featured products', async () => {
    await expect(homeLoader(loaderArgs())).resolves.toEqual(productsResponse)
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products?featured=true`)
  })

  it('answers from the cache the second time', async () => {
    const args = loaderArgs()
    await homeLoader(args)

    await homeLoader(args)

    expect(api.requests).toHaveLength(1)
  })

  it('throws when the request fails', async () => {
    api.replyWith({ status: 500 })

    await expect(homeLoader(loaderArgs())).rejects.toMatchObject({ status: 500 })
  })
})
