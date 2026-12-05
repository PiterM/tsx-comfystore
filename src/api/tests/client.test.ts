import axios from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL, API_TIMEOUT_MS } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { ApiError, apiClient, setTokenGetter } from '../client'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
})

afterEach(() => {
  api.restore()
  setTokenGetter(() => null)
})

const failure = (url = '/products') => apiClient.get(url).catch((error: unknown) => error)

describe('apiClient', () => {
  it('uses the configured base URL and timeout', async () => {
    await apiClient.get('/products')

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/products`)
    expect(api.lastRequest().timeout).toBe(API_TIMEOUT_MS)
  })

  it.each(['/orders', '/orders/5', '/orders?page=2'])('adds the token to %s', async (url) => {
    setTokenGetter(() => 'fake-token')

    await apiClient.get(url)

    expect(api.lastRequest().headers.Authorization).toBe('Bearer fake-token')
  })

  it.each(['/products', '/auth/local', '/orders-export'])(
    'does not send the token to %s',
    async (url) => {
      setTokenGetter(() => 'fake-token')

      await apiClient.get(url)

      expect(api.lastRequest().headers.Authorization).toBeUndefined()
    }
  )

  it('sends no header without a token', async () => {
    await apiClient.get('/orders')

    expect(api.lastRequest().headers.Authorization).toBeUndefined()
  })

  it('reads the token on every request', async () => {
    let token = 'first'
    setTokenGetter(() => token)
    await apiClient.get('/orders')
    token = 'second'

    await apiClient.get('/orders')

    expect(api.lastRequest().headers.Authorization).toBe('Bearer second')
  })
})

describe('error normalisation', () => {
  it.each([400, 403, 404, 500])('keeps the status and server message of a %i', async (status) => {
    const details = { errors: [] }
    api.replyWith({
      status,
      data: { data: null, error: { status, name: 'SomeError', message: 'Nope', details } },
    })

    const error = await failure()

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ name: 'ApiError', status, message: 'Nope', details })
  })

  it.each([
    '<html>Bad Gateway</html>',
    undefined,
    null,
    { error: null },
    { error: { message: 5 } },
  ])('uses a generic message when the body is %j', async (data) => {
    api.replyWith({ status: 502, data })

    expect(await failure()).toMatchObject({ status: 502, message: 'Something went wrong' })
  })

  it.each(['network-error', 'timeout'] as const)('reports a %s without a status', async (reply) => {
    api.replyWith(reply)

    const error = await failure()

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: null, message: 'Cannot reach the server' })
  })

  it('does not keep the request, which may hold a password or a token', async () => {
    api.replyWith({ status: 400 })

    const error = await apiClient
      .post('/auth/local', { password: 'fake-password' })
      .catch((caught: unknown) => caught)

    expect(JSON.stringify(error)).not.toContain('fake-password')
    expect(error).not.toHaveProperty('config')
    expect(error).not.toHaveProperty('cause')
  })

  it('passes cancellation through unchanged', async () => {
    const controller = new AbortController()
    controller.abort()

    const error = await apiClient
      .get('/products', { signal: controller.signal })
      .catch((caught: unknown) => caught)

    expect(axios.isCancel(error)).toBe(true)
  })

  it('passes errors from outside axios through unchanged', async () => {
    const broken = new TypeError('broken getter')
    setTokenGetter(() => {
      throw broken
    })

    expect(await failure('/orders')).toBe(broken)
  })
})
