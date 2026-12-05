import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { setTokenGetter } from '../client'
import { createOrder, getOrders } from '../orders'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  setTokenGetter(() => 'fake-token')
})

afterEach(() => {
  api.restore()
  setTokenGetter(() => null)
})

const payload = {
  name: 'Jane',
  address: 'Main Street 1',
  chargeTotal: 82477,
  orderTotal: '$824.77',
  cartItems: [],
  numItemsInCart: 21,
}

describe('orders API', () => {
  it('requests a page of orders with the token', async () => {
    api.replyWith({ status: 200, data: { data: [] } })
    const { signal } = new AbortController()

    await expect(getOrders(3, signal)).resolves.toEqual({ data: [] })

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/orders?page=3`)
    expect(api.lastRequest().headers.Authorization).toBe('Bearer fake-token')
    expect(api.lastRequest().signal).toBe(signal)
  })

  it('wraps the new order in "data" and returns nothing', async () => {
    api.replyWith({ status: 200, data: { id: 45 } })

    await expect(createOrder(payload)).resolves.toBeUndefined()

    expect(api.lastRequest().method).toBe('post')
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/orders`)
    expect(api.lastRequest().headers.Authorization).toBe('Bearer fake-token')
    expect(JSON.parse(String(api.lastRequest().data))).toEqual({ data: payload })
  })
})
