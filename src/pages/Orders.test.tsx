import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import pagedMockup from '../../.docs/ui/html_mockup/orders-all-page1.html?raw'
import mockup from '../../.docs/ui/html_mockup/orders.html?raw'
import type { CartItem, Order } from '../api/types'
import { itemAdded } from '../store/cartSlice'
import { setupStore } from '../store/store'
import { loginSucceeded, selectToken } from '../store/userSlice'
import { installFakeAdapter } from '../test/fakeAdapter'
import { user } from '../test/fixtures/auth'
import { order, ordersPageOf } from '../test/fixtures/orders'
import { classes, find, shape } from '../test/mockup'
import { formatDate } from '../utils/formatDate'
import { renderApp, setupAppTests } from '../test/renderApp'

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
})

const containers = () => Array.from(screen.getByRole('main').children)

// Zamierzone różnice względem makiety, żeby tabela nie miała poziomego suwaka (SPEC.md 9.8):
// tekst się zawija (bez zawijania zostają liczby), a poniżej "md" odstępy komórek są mniejsze.
// Kolejność jak kolumn.
const WRAPPING = [[], [], ['whitespace-nowrap'], ['whitespace-nowrap'], []]

const expectedCell = (cell: Element, extra: string[] = []) =>
  [
    ...classes(cell).filter((name) => name !== 'whitespace-nowrap' && name !== 'px-4'),
    'px-3',
    'md:px-4',
    ...extra,
  ].sort()

describe('Orders page matches the mockup', () => {
  it('has the structure of the heading and the table', async () => {
    renderOrders()
    await title()
    const [heading, tableBox] = containers()

    expect(shape(heading as Element)).toEqual(shape(find(mockup, 'main > div:nth-child(1)')))

    // "scope" i teksty nie wchodzą do porównania, tylko znaczniki i klasy
    const expected = find(mockup, 'main > div:nth-child(2)')
    // Dodane "overflow-y-hidden": wiersze wjeżdżają od 16 px niżej, a kontener z "overflow-x-auto"
    // przewija też w pionie, więc w czasie animacji migał pionowy suwak (SPEC.md 9.8)
    expect(classes(tableBox as Element)).toEqual([...classes(expected), 'overflow-y-hidden'].sort())
    const parts = (box: Element, selector: string) => Array.from(box.querySelectorAll(selector))
    for (const selector of ['table', 'thead', 'tr']) {
      expect(parts(tableBox as Element, selector).map(classes)).toEqual(
        parts(expected, selector).map(classes)
      )
    }
    expect(parts(tableBox as Element, 'th').map(classes)).toEqual(
      parts(expected, 'th').map((cell) => expectedCell(cell))
    )
    expect(parts(tableBox as Element, 'td').map(classes)).toEqual(
      parts(expected, 'td').map((cell, index) =>
        expectedCell(cell, WRAPPING[index % WRAPPING.length])
      )
    )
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

  it('has the classes of the cards', async () => {
    renderOrders()
    await title()
    const [, , list] = containers()
    const expected = find(mockup, 'main > div:nth-child(3)')

    expect(classes(list as Element)).toEqual(classes(expected))
    Array.from(list?.children ?? []).forEach((card, index) => {
      const expectedCard = expected.children[index] as Element
      const details = card.firstElementChild as Element
      // W makiecie karta to same <div>, tutaj w środku jest lista opisów, która przejmuje odstępy
      expect([...classes(card), ...classes(details)].sort()).toEqual(classes(expectedCard))
      Array.from(details.children).forEach((row, field) => {
        const expectedRow = expectedCard.children[field] as Element
        expect(classes(row)).toEqual(classes(expectedRow))
        const [label, value] = Array.from(row.children, classes)
        const [expectedLabel, expectedValue = []] = Array.from(expectedRow.children, classes)
        expect(label).toEqual(expectedLabel)
        // Długi adres bez spacji ma się zawinąć, a nie rozepchnąć kartę
        expect(value).toEqual([...expectedValue, 'min-w-0', 'wrap-break-word'].sort())
      })
    })
  })

  it('has the space under a list without pagination', async () => {
    renderOrders()
    await title()

    expect(classes(containers().at(-1) as Element)).toEqual(
      classes(find(mockup, 'main > div:last-child'))
    )
  })

  it('has the structure of the pagination', async () => {
    api.replyWith({ status: 200, data: ordersPageOf(10, { pageCount: 140, total: 1396 }) })
    renderOrders()
    await title()

    expect(shape(pagination()?.firstElementChild as Element)).toEqual(
      shape(find(pagedMockup, 'main > div:last-child'))
    )
  })
})
