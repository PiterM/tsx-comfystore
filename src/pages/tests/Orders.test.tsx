import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { CartItem, Order } from '../../api/types'
import { itemAdded } from '../../store/cartSlice'
import { setupStore } from '../../store/store'
import { loginSucceeded, selectToken } from '../../store/userSlice'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { user } from '../../test-utils/fixtures/auth'
import { order, ordersPageOf } from '../../test-utils/fixtures/orders'
import { formatDate } from '../../utils/formatDate'
import { renderApp, setupAppTests } from '../../test-utils/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: ordersPageOf(4) })
})

afterEach(() => {
  api.restore()
})

const renderOrders = (path = '/orders') => {
  const store = setupStore()
  store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
  const { router } = renderApp(path, { store })
  return { router, store }
}

const title = (name = 'Your Orders') => screen.findByRole('heading', { level: 1, name })
const table = () => screen.getByRole('table')
const bodyRows = () => within(table()).getAllByRole('row').slice(1)
const cards = () => Array.from(screen.getByRole('main').querySelectorAll('dl'))
const texts = (elements: Iterable<Element>) =>
  Array.from(elements, (element) => element.textContent)
const pagination = () => screen.queryByRole('navigation', { name: 'Pagination' })

const LABELS = ['Name', 'Address', 'Products', 'Cost', 'Date']
const FIRST = [
  'Customer 1',
  'Main Street 1',
  '2',
  '$285.98',
  formatDate(order.attributes.createdAt),
]

describe('Orders page', () => {
  it('shows the number of all orders', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(10, { pageCount: 140, total: 1396 }) })
    renderOrders()
    await title()

    expect(screen.getByText('Total Orders: 1396')).toBeInTheDocument()
  })

  it('shows the orders in a table, in the order of the API', async () => {
    renderOrders()
    await title()

    expect(texts(within(table()).getAllByRole('columnheader'))).toEqual(LABELS)
    expect(bodyRows()).toHaveLength(4)
    expect(texts(within(bodyRows()[0] as HTMLElement).getAllByRole('cell'))).toEqual(FIRST)
    expect(bodyRows()[3]).toHaveTextContent('Customer 4')
  })

  it('has the same orders as cards for small screens', async () => {
    renderOrders()
    await title()

    expect(cards()).toHaveLength(4)
    expect(texts(cards()[0]?.querySelectorAll('dt') ?? [])).toEqual(LABELS)
    expect(texts(cards()[0]?.querySelectorAll('dd') ?? [])).toEqual(FIRST)
  })

  it('has no pagination for a single page', async () => {
    renderOrders()
    await title()

    expect(pagination()).not.toBeInTheDocument()
  })

  it('moves between pages and keeps the page in the address', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(10, { pageCount: 3, total: 24 }) })
    const { router } = renderOrders()
    await title()

    api.replyWith({ status: 200, data: ordersPageOf(4, { page: 3, pageCount: 3, total: 24 }) })
    fireEvent.click(within(pagination() as HTMLElement).getByRole('link', { name: '3' }))

    await waitFor(() => expect(router.state.location.search).toBe('?page=3'))
    await waitFor(() => expect(bodyRows()).toHaveLength(4))
    expect(api.lastRequest().params).toMatchObject({ page: 3 })
    expect(within(pagination() as HTMLElement).getByRole('link', { name: '3' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('moves the focus to the start of the list after changing the page', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(10, { pageCount: 3, total: 24 }) })
    renderOrders()
    await title()

    fireEvent.click(within(pagination() as HTMLElement).getByRole('link', { name: 'Next' }))

    await waitFor(() => expect(screen.getByText('Total Orders: 24')).toHaveFocus())
  })

  it('offers the products when there are no orders', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(0, { pageCount: 0 }) })
    renderOrders()

    await title('No Orders Yet')
    expect(screen.getByText('Orders you place will show up here.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse Products' })).toHaveAttribute(
      'href',
      '/products'
    )
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('shows a new order after checkout although the list was cached', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(1) })
    const { router, store } = renderOrders()
    await title()
    act(() => {
      store.dispatch(itemAdded({ ...(order.attributes.cartItems[0] as CartItem) }))
    })
    await act(() => router.navigate('/checkout'))
    await title('Place Your Order')
    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Jane' } })
    fireEvent.change(screen.getByLabelText('Address'), { target: { value: '1 Test Street' } })

    api.replyWith({ status: 200, data: ordersPageOf(2) })
    fireEvent.click(screen.getByRole('button', { name: 'Place your order' }))

    await title()
    await waitFor(() => expect(bodyRows()).toHaveLength(2))
    expect(screen.getByText('Total Orders: 2')).toBeInTheDocument()
  })

  it('ends the session when the API rejects the token', async () => {
    api.replyWith({ status: 401 })
    const { store, router } = renderOrders('/orders?page=2')

    await title('Login')
    expect(await screen.findByText('Session expired')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?redirectTo=%2Forders%3Fpage%3D2')
    expect(selectToken(store.getState())).toBeNull()
  })

  // Przecięcie zwykłego słowa wygląda źle, ale bardzo długie rozepchnęłoby tabelę
  it('lets only a word too long for a column be cut', async () => {
    const [first] = ordersPageOf(1).data
    const long = 'x'.repeat(21)
    api.replyWith({
      status: 200,
      data: {
        ...ordersPageOf(1),
        data: [
          {
            ...(first as Order),
            attributes: { ...order.attributes, name: 'x'.repeat(20), address: `Main ${long}` },
          },
        ],
      },
    })
    renderOrders()
    await title()
    const [name, address] = within(bodyRows()[0] as HTMLElement).getAllByRole('cell')

    expect(name).not.toHaveClass('wrap-anywhere')
    expect(address).toHaveClass('wrap-anywhere')
  })

  it('breaks the date only between the time and the day', async () => {
    renderOrders()
    await title()
    const cell = within(bodyRows()[0] as HTMLElement).getAllByRole('cell')[4] as HTMLElement
    const [time, day] = formatDate(order.attributes.createdAt).split(' - ')

    expect(texts(cell.querySelectorAll('.whitespace-nowrap'))).toEqual([`${time} -`, day])
  })
})

// jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
describe('Orders layout', () => {
  const renderLoaded = async () => {
    renderOrders()
    await title()
  }

  it('does not let the table scroll vertically while its rows animate in', async () => {
    await renderLoaded()

    // "overflow-x-auto" włącza też przewijanie w pionie, a wiersze wjeżdżają od 16 px niżej
    expect(table().parentElement).toHaveClass('overflow-x-auto', 'overflow-y-hidden')
  })

  it('has narrow cells below "md", so the table needs no horizontal scrollbar', async () => {
    await renderLoaded()
    const headers = within(table()).getAllByRole('columnheader')
    const cells = within(bodyRows()[0] as HTMLElement).getAllByRole('cell')

    expect([...headers, ...cells]).toHaveLength(10)
    for (const cell of [...headers, ...cells]) {
      expect(cell).toHaveClass('px-3', 'md:px-4')
      expect(cell).not.toHaveClass('px-4')
    }
  })

  it('keeps only the product count and the cost on one line', async () => {
    await renderLoaded()
    const oneLine = (elements: HTMLElement[]) =>
      elements.map((element) => element.classList.contains('whitespace-nowrap'))

    expect(oneLine(within(bodyRows()[0] as HTMLElement).getAllByRole('cell'))).toEqual([
      false,
      false,
      true,
      true,
      false,
    ])
    expect(oneLine(within(table()).getAllByRole('columnheader'))).not.toContain(true)
  })

  it('wraps a very long word on a card instead of letting it out', async () => {
    await renderLoaded()
    const values = Array.from(cards()[0]?.querySelectorAll('dd') ?? [])

    expect(values).toHaveLength(5)
    for (const value of values) expect(value).toHaveClass('min-w-0', 'wrap-break-word')
  })
})
