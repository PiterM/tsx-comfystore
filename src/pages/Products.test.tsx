import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import emptyMockup from '../../.docs/ui/html_mockup/products-empty.html?raw'
import mockup from '../../.docs/ui/html_mockup/products-filtered-chairs.html?raw'
import { setupPersistentStore } from '../store/persistence'
import { setupStore } from '../store/store'
import { installFakeAdapter } from '../test/fakeAdapter'
import { productsResponse } from '../test/fixtures/products'
import { classes, find, shape } from '../test/mockup'
import { renderApp, setupAppTests } from '../test/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
})

afterEach(() => {
  api.restore()
})

const replyWithPages = (pageCount: number, total: number, data = productsResponse.data) =>
  api.replyWith({
    status: 200,
    data: {
      data,
      meta: { ...productsResponse.meta, pagination: { page: 1, pageSize: 10, pageCount, total } },
    },
  })

const renderProducts = async (path = '/products', store = setupStore()) => {
  const { router } = renderApp(path, { store })
  await screen.findByRole('heading', { level: 1, name: 'Products' })
  return router
}

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label)
const change = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } })

const formState = () => ({
  search: field('Search Product').value,
  company: field('Select Company').value,
  category: field('Select Category').value,
  order: field('Sort By').value,
  price: field('Select Price').value,
  shipping: field('Free Shipping').checked,
})

const DEFAULTS = {
  search: '',
  company: 'all',
  category: 'all',
  order: 'a-z',
  price: '100000',
  shipping: false,
}

const FILTERED =
  '/products?search=bed&company=Modenza&category=Chairs&order=high&price=50000&shipping=on'
const FILTERED_STATE = {
  search: 'bed',
  company: 'Modenza',
  category: 'Chairs',
  order: 'high',
  price: '50000',
  shipping: true,
}

const options = (label: string) =>
  within(field(label))
    .getAllByRole<HTMLOptionElement>('option')
    .map((option) => [option.value, option.textContent])

const params = (search: string) => Object.fromEntries(new URLSearchParams(search))

describe('Products page', () => {
  it('shows the default filters with the options from the API', async () => {
    await renderProducts()

    expect(formState()).toEqual(DEFAULTS)
    expect(options('Select Company').map(([value]) => value)).toEqual(['all', 'Artifex', 'Modenza'])
    expect(options('Select Category').map(([value]) => value)).toEqual(['all', 'Sofas', 'Chairs'])
    expect(options('Sort By')).toEqual([
      ['a-z', 'a-z'],
      ['z-a', 'z-a'],
      ['low', 'price: low to high'],
      ['high', 'price: high to low'],
    ])
    expect(screen.getByText('Max: $1,000.00')).toBeInTheDocument()
  })

  it('shows the number of products and the products', async () => {
    await renderProducts()

    expect(screen.getByText('2 products')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
  })

  it('fills the form from the address', async () => {
    await renderProducts(FILTERED)

    expect(formState()).toEqual(FILTERED_STATE)
    expect(screen.getByText('$500.00')).toBeInTheDocument()
  })

  it('does not search before "Search" is pressed', async () => {
    const router = await renderProducts()

    change('Search Product', 'sofa')
    change('Select Category', 'Sofas')

    expect(router.state.location.search).toBe('')
    expect(api.requests).toHaveLength(1)
  })

  it('puts the filters into the address and starts again at page 1', async () => {
    const router = await renderProducts('/products?page=2')
    change('Search Product', 'sofa')
    change('Select Company', 'Artifex')
    change('Select Category', 'Sofas')
    change('Sort By', 'low')
    change('Select Price', '25000')
    fireEvent.click(field('Free Shipping'))

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() => expect(api.requests).toHaveLength(2))
    await waitFor(() =>
      expect(params(router.state.location.search)).toEqual({
        search: 'sofa',
        company: 'Artifex',
        category: 'Sofas',
        order: 'low',
        price: '25000',
        shipping: 'on',
      })
    )
    expect(api.lastRequest().params).toMatchObject({ price: 25000, page: 1 })
  })

  // Enter w polu wysyła formularz; jsdom tego nie robi sam, więc test wysyła go wprost
  const submitFrom = async (label: string, router: Awaited<ReturnType<typeof renderProducts>>) => {
    const previous = router.state.location.key
    const before = field(label)
    act(() => before.focus())
    fireEvent.submit(before.closest('form') as HTMLFormElement)
    await waitFor(() => expect(router.state.location.key).not.toBe(previous))
    // Router zmienia stan, zanim React narysuje nowe pola; stare nadal mogłoby mieć fokus
    await waitFor(() => expect(field(label)).not.toBe(before))
  }

  it('keeps the focus in the field the search was sent from', async () => {
    const router = await renderProducts()
    change('Search Product', 'sofa')

    await submitFrom('Search Product', router)

    await waitFor(() => expect(field('Search Product')).toHaveFocus())
    expect(field('Search Product').selectionStart).toBe(4)

    await submitFrom('Sort By', router)
    await waitFor(() => expect(field('Sort By')).toHaveFocus())
  })

  it('does not move the focus into the form on other navigation', async () => {
    const router = await renderProducts()
    await submitFrom('Search Product', router)
    act(() => field('Search Product').blur())

    await act(() => router.navigate(FILTERED))

    expect(document.body).toHaveFocus()
  })

  it('clears the address and the form on "Reset"', async () => {
    const router = await renderProducts(FILTERED)

    fireEvent.click(screen.getByRole('link', { name: 'Reset' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
    await waitFor(() => expect(formState()).toEqual(DEFAULTS))
  })

  it('also drops changes that were never searched', async () => {
    await renderProducts()
    change('Search Product', 'sofa')
    change('Select Price', '25000')
    fireEvent.click(field('Free Shipping'))

    fireEvent.click(screen.getByRole('link', { name: 'Reset' }))

    await waitFor(() => expect(formState()).toEqual(DEFAULTS))
    expect(screen.getByText('$1,000.00')).toBeInTheDocument()
  })

  it('follows back and forward', async () => {
    const router = await renderProducts()
    await act(() => router.navigate(FILTERED))
    expect(formState()).toEqual(FILTERED_STATE)

    await act(() => router.navigate(-1))
    expect(formState()).toEqual(DEFAULTS)

    await act(() => router.navigate(1))
    expect(formState()).toEqual(FILTERED_STATE)
  })

  it('shows "all" for an unknown company in the address', async () => {
    await renderProducts('/products?company=Nope')

    expect(field('Select Company').value).toBe('all')
  })
})

const layoutButton = (name: string) => screen.getByRole('button', { name })
// W widoku listy pod tytułem jest nazwa firmy
const isList = () => screen.queryByText('Modenza', { selector: 'p' }) !== null

describe('Products layout', () => {
  it('shows a grid at first and a list after switching', async () => {
    await renderProducts()
    expect(isList()).toBe(false)

    fireEvent.click(layoutButton('List view'))

    // Zaraz po wejściu na stronę subskrypcja store może jeszcze czekać, więc zmiana nie jest
    // natychmiastowa
    await waitFor(() => expect(isList()).toBe(true))
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2)
    expect(api.requests).toHaveLength(1)
  })

  it('remembers the layout after a reload', async () => {
    await renderProducts('/products', setupPersistentStore())
    fireEvent.click(layoutButton('List view'))
    cleanup()

    await renderProducts('/products', setupPersistentStore())

    expect(isList()).toBe(true)
    expect(layoutButton('List view')).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('Products pages', () => {
  const pagination = () => screen.queryByRole('navigation', { name: 'Pagination' })
  const inPagination = (name: string) =>
    within(pagination() as HTMLElement).getByRole('link', { name })

  it('has no pagination for a single page', async () => {
    await renderProducts()

    expect(pagination()).not.toBeInTheDocument()
  })

  // Widok wraca na górę, więc fokus nie może zostać na linku pod listą
  it('moves the focus to the start of the results after changing the page', async () => {
    replyWithPages(3, 21)
    const router = await renderProducts()
    expect(document.body).toHaveFocus()

    inPagination('2').focus()
    fireEvent.click(inPagination('2'))

    await waitFor(() => expect(screen.getByText('21 products')).toHaveFocus())

    // Cofnięcie nie jest przejściem przez paginację
    act(() => screen.getByText('21 products').blur())
    await act(() => router.navigate(-1))
    expect(document.body).toHaveFocus()
  })

  it('moves between pages and keeps the filters', async () => {
    replyWithPages(3, 21)
    const router = await renderProducts('/products?category=Chairs')

    fireEvent.click(inPagination('2'))

    await waitFor(() => expect(api.requests).toHaveLength(2))
    expect(api.lastRequest().params).toMatchObject({ category: 'Chairs', page: 2 })
    await waitFor(() =>
      expect(params(router.state.location.search)).toEqual({ category: 'Chairs', page: '2' })
    )
    expect(field('Select Category').value).toBe('Chairs')
  })
})

describe('Products without results', () => {
  beforeEach(() => replyWithPages(0, 0, []))

  it('says that nothing was found and offers to reset the filters', async () => {
    const router = await renderProducts('/products?search=zzz')

    expect(screen.getByText('0 product')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'No products found' })).toBeVisible()
    expect(
      screen.getByText('Sorry, no products matched your search. Try adjusting your filters.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('link', { name: 'Reset filters' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('looks like the mockup', async () => {
    await renderProducts('/products?search=zzz')
    const empty = screen.getByRole('main').lastElementChild as Element

    expect(shape(empty)).toEqual(shape(find(emptyMockup, 'main > div:last-child')))
  })
})

const containers = () => Array.from(screen.getByRole('main').children)
const inMockup = (selector: string) => find(mockup, `main > ${selector}`)

describe('Products page matches the mockup', () => {
  it('has the classes of the filter card, its fields and buttons', async () => {
    await renderProducts()
    const [, filters] = containers()
    const card = filters?.firstElementChild as Element
    const form = card.querySelector('form') as Element
    const expected = inMockup('div:first-child > div')

    expect(classes(filters as Element)).toEqual(classes(inMockup('div:first-child')))
    // Karta i siatka to w makiecie jeden element, tutaj karta i formularz
    expect([...classes(card), ...classes(form)].sort()).toEqual(classes(expected))

    const [fields, buttons] = Array.from(form.children)
    const wrappers = [...Array.from(fields?.children ?? []), buttons as Element]
    expect(wrappers.map(classes)).toEqual(Array.from(expected.children).map(classes))
    expect(classes(screen.getByRole('button', { name: 'Search' }))).toEqual(
      classes(find(mockup, 'button', 'Search'))
    )
    expect(classes(screen.getByRole('link', { name: 'Reset' }))).toEqual(
      classes(find(mockup, 'button', 'Reset'))
    )
  })

  it('has the classes of the count line, the divider and the grid', async () => {
    await renderProducts()
    const [, , count, divider, grid] = containers()

    expect(classes(count as Element)).toEqual(classes(inMockup('div:nth-child(2)')))
    expect(classes(count?.firstElementChild as Element)).toEqual(
      classes(inMockup('div:nth-child(2) > p'))
    )
    expect(classes(divider as Element)).toEqual(classes(inMockup('div:nth-child(3)')))
    expect(classes(grid as Element)).toEqual(classes(inMockup('div:nth-child(4)')))
  })
})
