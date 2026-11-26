import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import type { RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import emptyMockup from '../../.docs/ui/html_mockup/checkout-empty.html?raw'
import mockup from '../../.docs/ui/html_mockup/checkout.html?raw'
import { ApiError, apiClient } from '../api/client'
import { routes } from '../router/router'
import { itemAdded, selectCartItems } from '../store/cartSlice'
import { setupStore } from '../store/store'
import { loginSucceeded } from '../store/userSlice'
import { installFakeAdapter } from '../test/fakeAdapter'
import { user } from '../test/fixtures/auth'
import { ordersResponse } from '../test/fixtures/orders'
import { classes, find, shape } from '../test/mockup'
import type { Shape } from '../test/mockup'
import { renderApp, setupAppTests } from '../test/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  // Po zamówieniu otwiera się lista zamówień, więc ta odpowiedź musi pasować do niej
  api.replyWith({ status: 200, data: ordersResponse })
})

afterEach(() => {
  api.restore()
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

const renderCheckout = ({ withItem = true, tree = routes as RouteObject[] } = {}) => {
  const store = setupStore()
  store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
  if (withItem) store.dispatch(itemAdded(line))
  const { router } = renderApp('/checkout', { store, tree })
  return { router, store, items: () => selectCartItems(store.getState()) }
}

const title = (name = 'Place Your Order') => screen.findByRole('heading', { level: 1, name })
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label)
const button = () => screen.getByRole<HTMLButtonElement>('button', { name: 'place your order' })
const fill = () => {
  fireEvent.change(field('First Name'), { target: { value: 'Jane' } })
  fireEvent.change(field('Address'), { target: { value: '1 Test Street' } })
}

// Odpowiedź na zamówienie, którą test zwalnia, kiedy chce
const holdRequests = () => {
  const requests: unknown[] = []
  let release = () => {}
  apiClient.defaults.adapter = (config) => {
    const reply = { data: ordersResponse, status: 200, statusText: '', headers: {}, config }
    // Wstrzymywane i liczone są tylko zamówienia; lista po nich odpowiada od razu
    if (config.method !== 'post') return Promise.resolve(reply)
    requests.push(config)
    return new Promise((resolve) => {
      release = () => resolve(reply)
    })
  }
  return { requests, release: () => act(async () => release()) }
}

describe('Checkout page', () => {
  it('shows the form and the totals of the cart', async () => {
    renderCheckout()
    await title()

    expect(
      screen.getByRole('heading', { level: 2, name: 'Shipping Information' })
    ).toBeInTheDocument()
    expect(field('First Name')).toBeRequired()
    expect(field('First Name')).toHaveAttribute('autocomplete', 'given-name')
    expect(field('Address')).toHaveAttribute('autocomplete', 'street-address')
    expect(screen.getByText('$151.77')).toBeInTheDocument()
    expect(button()).toHaveAttribute('type', 'submit')
  })

  it('says that there is nothing to check out', async () => {
    renderCheckout({ withItem: false })

    await title('Your Cart Is Empty')
    expect(
      screen.getByText('Add a few products to your cart before checking out.')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse Products' })).toHaveAttribute(
      'href',
      '/products'
    )
  })

  it('shows errors under the fields and focuses the first one', async () => {
    renderCheckout()
    await title()

    fireEvent.click(button())

    await screen.findByText('First name is required')
    expect(screen.getByText('Address is required')).toBeInTheDocument()
    await waitFor(() => expect(field('First Name')).toHaveFocus())
  })

  it('places the order, empties the cart and shows the orders', async () => {
    const { router, items } = renderCheckout()
    await title()
    fill()

    fireEvent.click(button())

    await title('Your Orders')
    expect(router.state.location.pathname).toBe('/orders')
    expect(await screen.findByText('Order placed')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
    expect(items()).toEqual([])
  })

  it('keeps the cart and the typed values after a failure', async () => {
    api.replyWith({ status: 500 })
    const { items } = renderCheckout()
    await title()
    fill()

    fireEvent.click(button())

    expect(
      await screen.findByText('Could not place your order. Please try again')
    ).toBeInTheDocument()
    expect(field('First Name').value).toBe('Jane')
    expect(field('Address').value).toBe('1 Test Street')
    expect(items()).toHaveLength(1)
    expect(button()).toBeEnabled()
  })

  it('gives the focus back to the button after a failed order', async () => {
    let reject = () => {}
    apiClient.defaults.adapter = () =>
      new Promise((_resolve, fail) => {
        reject = () => fail(new ApiError('Oops', 500))
      })
    renderCheckout()
    await title()
    fill()
    button().focus()
    fireEvent.click(button())
    // Przeglądarka zdejmuje fokus z wyłączonego przycisku. jsdom nie zrobi tego sam ani nie
    // pozwoli na to po wyłączeniu, więc robimy to od razu po kliknięciu.
    button().blur()
    expect(document.body).toHaveFocus()
    await waitFor(() => expect(button()).toBeDisabled())

    await act(async () => reject())

    await waitFor(() => expect(button()).toHaveFocus())
  })

  it('sends one order however often the button is pressed', async () => {
    const held = holdRequests()
    renderCheckout()
    await title()
    fill()

    fireEvent.click(button())
    await waitFor(() => expect(button()).toBeDisabled())
    fireEvent.click(button())

    expect(held.requests).toHaveLength(1)
    await held.release()
    await title('Your Orders')
    expect(held.requests).toHaveLength(1)
  })

  it('sends one order when the form is submitted again while the order is on its way', async () => {
    const held = holdRequests()
    renderCheckout()
    await title()
    fill()
    const form = field('Address').closest('form') as HTMLFormElement

    fireEvent.submit(form)
    await waitFor(() => expect(held.requests).toHaveLength(1))
    // Kolejne Entery, które w przeglądarce wyprzedzają wyłączenie przycisku
    fireEvent.submit(form)
    await act(() => new Promise((done) => setTimeout(done, 50)))

    expect(held.requests).toHaveLength(1)
    await held.release()
    await title('Your Orders')
    expect(await screen.findAllByText('Order placed')).toHaveLength(1)
  })

  it('does not flash the empty cart while the orders page is loading', async () => {
    let finish = () => {}
    const loading = new Promise<null>((resolve) => {
      finish = () => resolve(null)
    })
    const withSlowOrders = (tree: RouteObject[]): RouteObject[] =>
      tree.map((route) => {
        if (route.path === 'orders') {
          return {
            ...route,
            lazy: undefined,
            loader: () => loading,
            Component: () => <h1>Done</h1>,
          }
        }
        return route.children
          ? ({ ...route, children: withSlowOrders(route.children) } as RouteObject)
          : route
      })
    const { items } = renderCheckout({ tree: withSlowOrders(routes) })
    await title()
    fill()

    fireEvent.click(button())

    await waitFor(() => expect(items()).toEqual([]))
    expect(await screen.findByRole('status')).toHaveTextContent('Loading')
    expect(screen.queryByText('Your Cart Is Empty')).not.toBeInTheDocument()
    await act(async () => finish())
    await title('Done')
  })

  it('sends the user to log in again when the token is rejected', async () => {
    api.replyWith({ status: 401 })
    const { router, store } = renderCheckout()
    await title()
    fill()

    fireEvent.click(button())

    await title('Login')
    expect(router.state.location.search).toBe('?redirectTo=%2Fcheckout')
    expect(await screen.findByText('Session expired')).toBeInTheDocument()
    expect(store.getState().user.token).toBeNull()
  })
})

const children = (node: Shape | undefined) => node?.children ?? []

describe('Checkout matches the mockup', () => {
  const sections = async () => {
    renderCheckout()
    await title()
    return Array.from(screen.getByRole('main').children)
  }

  it('has the classes of the heading and the layout', async () => {
    const [heading, layout] = await sections()
    const expected = find(mockup, 'main > div:last-child')

    expect(shape(heading as Element)).toEqual(shape(find(mockup, 'main > div:first-child')))
    expect(classes(layout as Element)).toEqual(classes(expected))
    expect(Array.from(layout?.children ?? [], classes)).toEqual(
      Array.from(expected.children, classes)
    )
  })

  it('has the classes of the form', async () => {
    const [, layout] = await sections()
    const column = layout?.firstElementChild as Element
    const expected = shape(find(mockup, 'main > div:last-child > div:first-child'))
    // Zamierzone różnice pól: białe tło i nazwa klasy fokusu w Tailwind v4
    const form = children(expected)[1]
    for (const wrapper of children(form).slice(0, 2)) {
      const input = children(wrapper)[1] as Shape
      input.classes = (input.classes ?? [])
        .map((name) => (name === 'focus:outline-none' ? 'focus:outline-hidden' : name))
        .concat('bg-white')
        .sort()
    }

    expect(shape(column)).toEqual(expected)
  })

  it('has the structure and classes of the totals', async () => {
    const [, layout] = await sections()

    expect(shape(layout?.lastElementChild as Element)).toEqual(
      shape(find(mockup, 'main > div:last-child > div:last-child'))
    )
  })

  it('has the structure of the empty checkout, with the title as the page heading', async () => {
    renderCheckout({ withItem: false })
    await title('Your Cart Is Empty')
    const expected = shape(find(emptyMockup, 'main > div'))
    ;(children(expected)[1] as Shape).tag = 'h1'

    expect(shape(screen.getByRole('main').firstElementChild as Element)).toEqual(expected)
  })
})
