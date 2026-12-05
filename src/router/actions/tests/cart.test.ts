import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { itemAdded, selectCartItems } from '../../../store/cartSlice'
import { setupStore } from '../../../store/store'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { cartAction } from '../cart'

beforeEach(() => {
  vi.spyOn(toast, 'success')
  vi.spyOn(toast, 'error')
})

afterEach(() => {
  vi.restoreAllMocks()
})

const line = {
  productID: 1,
  title: 'Sofa',
  company: 'Artifex',
  image: 'https://example.com/sofa.jpg',
  price: '12999',
  productColor: '#ff0000',
  amount: 2,
}

const setup = () => {
  const store = setupStore()
  store.dispatch(itemAdded(line))
  const context = createGetContext({ store, queryClient: createTestQueryClient() })()

  const send = (fields: Record<string, string>) => {
    const body = new URLSearchParams(fields)
    const request = new Request('http://localhost/cart', { method: 'POST', body })
    const url = new URL(request.url)
    return cartAction({ context, request, params: {}, url, pattern: '/cart' })
  }

  return { send, items: () => selectCartItems(store.getState()) }
}

const ID = '1#ff0000'

describe('cart action', () => {
  it('changes the amount of a line', async () => {
    const { send, items } = setup()

    await send({ intent: 'update-amount', cartID: ID, amount: '12' })

    expect(items()).toMatchObject([{ amount: 12 }])
    // Stały "toastId" na pozycję: kolejne zmiany nie mnożą powiadomień
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Amount updated', {
      toastId: `amount-${ID}`,
    })
  })

  it('removes a line', async () => {
    const { send, items } = setup()

    await send({ intent: 'remove', cartID: ID })

    expect(items()).toEqual([])
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Item removed from your cart')
  })

  // Np. drugie kliknięcie "Remove": efekt, o który chodziło, już jest
  it('stays silent when the line to remove is already gone', async () => {
    const { send, items } = setup()
    await send({ intent: 'remove', cartID: ID })

    await send({ intent: 'remove', cartID: ID })

    expect(items()).toEqual([])
    expect(toast.success).toHaveBeenCalledOnce()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it.each<Record<string, string>>([
    { intent: 'update-amount', cartID: ID, amount: '0' },
    { intent: 'update-amount', cartID: ID, amount: '13' },
    { intent: 'update-amount', cartID: ID, amount: '2.5' },
    { intent: 'update-amount', cartID: ID },
    { intent: 'update-amount', cartID: 'unknown', amount: '1' },
    { intent: 'clear', cartID: ID },
    { cartID: ID },
  ])('refuses %j', async (fields) => {
    const { send, items } = setup()

    await send(fields)

    expect(items()).toMatchObject([{ amount: 2 }])
    expect(toast.success).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('Could not update your cart')
  })
})
