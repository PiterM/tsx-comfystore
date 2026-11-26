import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import emptyMockup from '../../.docs/ui/html_mockup/cart-empty.html?raw'
import mockup from '../../.docs/ui/html_mockup/cart.html?raw'
import type { NewCartItem } from '../store/cartSlice'
import App from '../App'
import { createGetContext } from '../router/context'
import { routes } from '../router/router'
import { itemAdded, selectCartItems } from '../store/cartSlice'
import { setupPersistentStore } from '../store/persistence'
import { setupStore } from '../store/store'
import { classes, find, shape } from '../test/mockup'
import type { Shape } from '../test/mockup'
import { createTestQueryClient } from '../test/renderWithProviders'

const table: NewCartItem = {
  productID: 19,
  title: 'Console Table',
  company: 'Luxora',
  image: 'https://example.com/table.jpg',
  price: '4599',
  productColor: '#dc2626',
  amount: 9,
}
const stool: NewCartItem = {
  productID: 18,
  title: 'Bar Stool Set',
  company: 'Modenza',
  image: 'https://example.com/stool.jpg',
  price: '3299',
  productColor: '#f97316',
  amount: 2,
}

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  act(() => toast.dismiss())
})

const renderCart = (items: NewCartItem[] = [table, stool], store = setupStore()) => {
  for (const item of items) store.dispatch(itemAdded(item))
  const dependencies = { store, queryClient: createTestQueryClient() }
  const router = createMemoryRouter(routes, {
    initialEntries: ['/cart'],
    getContext: createGetContext(dependencies),
  })
  render(<App {...dependencies} router={router} />)
  return { router, items: () => selectCartItems(store.getState()) }
}

const title = (name = 'Shopping Cart') => screen.findByRole('heading', { level: 1, name })
const emptyTitle = () => title('Your Cart Is Empty')
const row = (name: string) =>
  within(screen.getByRole('heading', { level: 3, name }).closest('.animate-entry') as HTMLElement)
const amount = (name: string) => row(name).getByLabelText<HTMLSelectElement>('Amount')
// Wiersz podsumowania: napis i kwota obok siebie
const total = (label: string) =>
  screen.getByText(label, { selector: 'span' }).nextElementSibling?.textContent
const badge = (name: string) => screen.findByRole('link', { name })

describe('Cart page', () => {
  it('shows every line with its details and total', async () => {
    renderCart()
    await title()
    const line = row('Console Table')

    expect(line.getByRole('img', { name: 'Console Table' })).toHaveAttribute(
      'src',
      'https://example.com/table.jpg'
    )
    expect(line.getByText('Luxora')).toBeInTheDocument()
    expect(line.getByRole('img', { name: '#dc2626' })).toHaveStyle({ backgroundColor: '#dc2626' })
    expect(line.getByText('$413.91')).toBeInTheDocument()
    expect(amount('Console Table').value).toBe('9')
    expect(amount('Console Table').options).toHaveLength(12)
    expect(row('Bar Stool Set').getByText('$65.98')).toBeInTheDocument()
  })

  it('shows the totals and the way to the checkout', async () => {
    renderCart()
    await title()

    expect(total('Subtotal')).toBe('$479.89')
    expect(total('Shipping')).toBe('$0.00')
    expect(total('Tax')).toBe('$47.99')
    expect(total('Order Total')).toBe('$527.88')
    expect(screen.getByRole('link', { name: 'PROCEED TO CHECKOUT' })).toHaveAttribute(
      'href',
      '/checkout'
    )
  })

  it('changes the amount, the totals and the badge', async () => {
    const { router, items } = renderCart()
    await title()

    fireEvent.change(amount('Console Table'), { target: { value: '1' } })

    await badge('Cart, 3 items')
    expect(amount('Console Table').value).toBe('1')
    expect(total('Subtotal')).toBe('$111.97')
    expect(items()).toMatchObject([{ amount: 1 }, { amount: 2 }])
    expect(await screen.findByText('Amount updated')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/cart')
  })

  it('removes lines until the cart is empty', async () => {
    renderCart()
    await title()

    fireEvent.click(row('Console Table').getByRole('button', { name: 'Remove' }))

    await badge('Cart, 2 items')
    expect(screen.queryByRole('heading', { name: 'Console Table' })).not.toBeInTheDocument()
    expect(await screen.findByText('Item removed from your cart')).toBeInTheDocument()

    fireEvent.click(row('Bar Stool Set').getByRole('button', { name: 'Remove' }))

    await emptyTitle()
    expect(screen.queryByText('Order Total')).not.toBeInTheDocument()
  })

  it('says that the empty cart is empty and leads to the products', async () => {
    renderCart([])

    await emptyTitle()
    expect(
      screen.getByText("Looks like you haven't added anything to your cart yet.")
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse Products' })).toHaveAttribute(
      'href',
      '/products'
    )
  })

  it('keeps the changes after a reload', async () => {
    renderCart([table, stool], setupPersistentStore())
    await title()
    fireEvent.change(amount('Bar Stool Set'), { target: { value: '4' } })
    await badge('Cart, 13 items')
    fireEvent.click(row('Console Table').getByRole('button', { name: 'Remove' }))
    await badge('Cart, 4 items')
    cleanup()

    renderCart([], setupPersistentStore())

    await title()
    expect(amount('Bar Stool Set').value).toBe('4')
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
  })
})

const children = (node: Shape | undefined) => node?.children ?? []
const withClasses = (node: Shape, ...extra: string[]) => {
  node.classes = [...(node.classes ?? []), ...extra].sort()
}

describe('Cart matches the mockup', () => {
  const sections = async () => {
    renderCart()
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

  it('has the classes of a line', async () => {
    const [, layout] = await sections()
    const line = layout?.firstElementChild?.firstElementChild as Element
    const expected = find(mockup, 'main .animate-entry')
    const [image, text, controls, sum] = Array.from(line.children)
    const [expectedImage, expectedText, expectedControls, expectedSum] = Array.from(
      expected.children
    )

    expect(classes(line)).toEqual(classes(expected))
    expect(classes(image as Element)).toEqual(classes(expectedImage as Element))
    const column = shape(expectedText as Element)
    // Długie słowo w tytule ma się zawinąć, a nie rozepchnąć wiersz
    withClasses(column, 'min-w-0')
    withClasses(children(column)[0] as Shape, 'wrap-break-word')
    expect(shape(text as Element)).toEqual(column)
    expect(classes(controls as Element)).toEqual(classes(expectedControls as Element))
    expect(classes(sum as Element)).toEqual(classes(expectedSum as Element))
    expect(classes(row('Console Table').getByRole('button', { name: 'Remove' }))).toEqual(
      classes(find(mockup, 'button', 'Remove'))
    )
  })

  it('has the structure and classes of the totals and the button', async () => {
    const [, layout] = await sections()
    const side = layout?.lastElementChild as Element

    expect(shape(side)).toEqual(shape(find(mockup, 'main > div:last-child > div:last-child')))
  })

  it('has the structure of the empty cart, with the title as the page heading', async () => {
    renderCart([])
    await emptyTitle()
    const expected = shape(find(emptyMockup, 'main > div'))
    ;(children(expected)[1] as Shape).tag = 'h1'

    expect(shape(screen.getByRole('main').firstElementChild as Element)).toEqual(expected)
  })
})
