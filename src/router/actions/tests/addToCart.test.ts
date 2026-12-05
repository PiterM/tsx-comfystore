import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { selectCartItems } from '../../../store/cartSlice'
import { setupStore } from '../../../store/store'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { sofa } from '../../../test-utils/fixtures/products'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { addToCartAction } from '../addToCart'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: { data: sofa } })
  vi.spyOn(toast, 'success')
  vi.spyOn(toast, 'info')
  vi.spyOn(toast, 'error')
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
})

const setup = () => {
  const store = setupStore()
  const context = createGetContext({ store, queryClient: createTestQueryClient() })()

  const add = (fields: Record<string, string> = {}, productId = '1') => {
    const body = new URLSearchParams({ color: '#FF6B6B', amount: '1', ...fields })
    const request = new Request(`http://localhost/products/${productId}`, { method: 'POST', body })
    const url = new URL(request.url)
    const params = { productOrCategory: productId }
    return addToCartAction({
      context,
      request,
      params,
      url,
      pattern: '/products/:productOrCategory?/:colorId?',
    })
  }

  return { add, items: () => selectCartItems(store.getState()) }
}

describe('add to cart action', () => {
  it('adds the chosen color and amount with the data of the product', async () => {
    const { add, items } = setup()

    // Cena i tytuł z formularza nie mogą mieć znaczenia
    await add({ color: '#4ECDC4', amount: '3', price: '1', title: 'Free' })

    expect(items()).toEqual([
      {
        cartID: '1#4ECDC4',
        productID: 1,
        title: 'Reclining Sectional Sofa',
        company: 'Artifex',
        image: 'https://example.com/sofa.jpg',
        price: '12999',
        productColor: '#4ECDC4',
        colorId: 2,
        amount: 3,
      },
    ])
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Item added to your cart')
  })

  it('adds to the line of the same color', async () => {
    const { add, items } = setup()
    await add({ amount: '2' })

    await add({ amount: '5' })

    expect(items()).toMatchObject([{ amount: 7 }])
  })

  it.each([
    ['goes over', ['10', '5']],
    ['is already full', ['10', '2', '1']],
  ])('says that the line was capped when it %s', async (_case, amounts) => {
    const { add, items } = setup()

    for (const amount of amounts) await add({ amount })

    expect(items()).toMatchObject([{ amount: 12 }])
    expect(toast.info).toHaveBeenLastCalledWith('Your cart holds at most 12 of this item')
    expect(toast.success).toHaveBeenCalledTimes(amounts.length - 1)
  })

  it('does not report a cap when the line just becomes full', async () => {
    const { add } = setup()
    await add({ amount: '10' })

    await add({ amount: '2' })

    expect(toast.info).not.toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledTimes(2)
  })

  it.each<Record<string, string>>([
    { amount: '0' },
    { amount: '11' },
    { amount: '1.5' },
    { amount: '' },
    { color: '#000000' },
    { color: '' },
  ])('refuses %j', async (fields) => {
    const { add, items } = setup()

    await add(fields)

    expect(items()).toEqual([])
    expect(toast.error).toHaveBeenCalledExactlyOnceWith('Could not add this item to your cart')
  })

  it('shows an error instead of leaving the page when the product cannot be loaded', async () => {
    api.replyWith('network-error')
    const { add, items } = setup()

    await expect(add()).resolves.toBeNull()

    expect(items()).toEqual([])
    expect(toast.error).toHaveBeenCalledOnce()
  })
})
