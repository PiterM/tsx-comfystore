import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../api/client'
import { API_BASE_URL } from '../../../config'
import { ordersKeys } from '../../../queries/orders'
import { itemAdded, selectCartItems } from '../../../store/cartSlice'
import { setupStore } from '../../../store/store'
import { loggedOut, loginSucceeded } from '../../../store/userSlice'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { user } from '../../../test-utils/fixtures/auth'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { checkoutAction } from '../checkout'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: {} })
  vi.spyOn(toast, 'success')
  vi.spyOn(toast, 'error')
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
})

const line = {
  productID: 19,
  title: 'Console Table',
  company: 'Luxora',
  image: 'https://example.com/table.jpg',
  price: '4599',
  productColor: '#dc2626',
  amount: 3,
}

const setup = ({ withItem = true } = {}) => {
  const store = setupStore()
  store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
  if (withItem) store.dispatch(itemAdded(line))
  const queryClient = createTestQueryClient()
  const context = createGetContext({ store, queryClient })()

  const send = (fields: Record<string, string> = { name: 'Jane', address: '1 Test Street' }) => {
    const body = new URLSearchParams(fields)
    const request = new Request('http://localhost/checkout', { method: 'POST', body })
    const url = new URL(request.url)
    return checkoutAction({ context, request, params: {}, url, pattern: '/checkout' })
  }

  return { store, queryClient, send, items: () => selectCartItems(store.getState()) }
}

describe('checkout action', () => {
  it('sends the order with the totals of the cart', async () => {
    const { send } = setup()

    await send({ name: '  Jane ', address: ' 1 Test Street  ' })

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/orders`)
    expect(api.lastRequest().method).toBe('post')
    expect(JSON.parse(api.lastRequest().data as string)).toEqual({
      data: {
        name: 'Jane',
        address: '1 Test Street',
        chargeTotal: 15177,
        orderTotal: '$151.77',
        cartItems: [{ ...line, cartID: '19#dc2626' }],
        numItemsInCart: 3,
      },
    })
  })

  it('clears the cart, marks the orders as stale and goes to them', async () => {
    const { send, items, queryClient } = setup()
    const key = [...ordersKeys.user(user.id), 1]
    queryClient.setQueryData(key, { data: [] })

    const result = await send()

    expect(items()).toEqual([])
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true)
    expect((result as Response).headers.get('Location')).toBe('/orders')
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Order placed')
  })

  // Enter wciśnięty kilka razy, zanim przycisk zdąży się wyłączyć
  it('sends one order for submissions made while the first is running', async () => {
    const { send, items } = setup()

    const results = await Promise.all([send(), send(), send()])

    expect(api.requests).toHaveLength(1)
    expect(results.map((result) => (result as Response).headers.get('Location'))).toEqual([
      '/orders',
      '/orders',
      '/orders',
    ])
    expect(items()).toEqual([])
    expect(toast.success).toHaveBeenCalledOnce()
  })

  it('can order again after the previous attempt has failed', async () => {
    api.replyWith({ status: 500 })
    const { send } = setup()
    await send()
    api.replyWith({ status: 200, data: {} })

    await send()

    expect(api.requests).toHaveLength(2)
    expect(toast.success).toHaveBeenCalledOnce()
  })

  it.each<[Record<string, string>, Record<string, string>]>([
    [{}, { name: 'First name is required', address: 'Address is required' }],
    [{ name: '   ', address: 'x' }, { name: 'First name is required' }],
    [{ name: 'Jane', address: ' ' }, { address: 'Address is required' }],
  ])('returns field errors for %j without ordering', async (fields, errors) => {
    const { send, items } = setup()

    await expect(send(fields)).resolves.toEqual({ errors })

    expect(api.requests).toHaveLength(0)
    expect(items()).toHaveLength(1)
  })

  it('does not order an empty cart', async () => {
    const { send } = setup({ withItem: false })

    await expect(send()).resolves.toBeNull()

    expect(api.requests).toHaveLength(0)
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('Your cart is empty')
  })

  it.each([
    [{ status: 400, data: {} }, 'Could not place your order. Please try again'],
    [{ status: 500 }, 'Could not place your order. Please try again'],
    // Bez odpowiedzi zamówienie mogło jednak powstać
    [
      'network-error' as const,
      'No response from the server. Check your orders before trying again',
    ],
    ['timeout' as const, 'No response from the server. Check your orders before trying again'],
  ])('keeps the cart after the failure %j', async (reply, message) => {
    api.replyWith(reply)
    const { send, items } = setup()

    await expect(send()).resolves.toBeNull()

    expect(items()).toHaveLength(1)
    expect(toast.error).toHaveBeenCalledExactlyOnceWith(message)
    expect(toast.success).not.toHaveBeenCalled()
  })

  it.each([401, 403])('lets a %i through to the route guard', async (status) => {
    api.replyWith({ status })
    const { send, items } = setup()

    await expect(send()).rejects.toMatchObject({ status })

    expect(items()).toHaveLength(1)
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('leaves the cart of someone who logged out while the order was sent', async () => {
    const { send, store, items } = setup()
    apiClient.defaults.adapter = async (config) => {
      // Koszyk w stanie należy już do kogoś innego
      store.dispatch(loggedOut())
      return { data: {}, status: 200, statusText: '', headers: {}, config }
    }

    await send()

    expect(items()).toHaveLength(1)
  })
})
