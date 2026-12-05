import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupPersistentStore } from '../../store/persistence'
import { setupStore } from '../../store/store'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { productsResponse } from '../../test-utils/fixtures/products'
import { renderApp, setupAppTests } from '../../test-utils/renderApp'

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
        order: 'low',
        price: '25000',
        shipping: 'on',
      })
    )
    // Kategoria jest w ścieżce
    expect(router.state.location.pathname).toBe('/products/Sofas')
    expect(api.lastRequest().params).toMatchObject({ category: 'Sofas', price: 25000, page: 1 })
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
// Firmę pokazują oba widoki, ale liczbę kolorów tylko metka w siatce
const isList = () =>
  screen.queryByText('Modenza', { selector: 'p' }) !== null &&
  screen.queryAllByText(/^\d+ colors?$/).length === 0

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
    const router = await renderProducts('/products/Chairs')

    fireEvent.click(inPagination('2'))

    await waitFor(() => expect(api.requests).toHaveLength(2))
    expect(api.lastRequest().params).toMatchObject({ category: 'Chairs', page: 2 })
    await waitFor(() => expect(params(router.state.location.search)).toEqual({ page: '2' }))
    expect(router.state.location.pathname).toBe('/products/Chairs')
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
})

describe('Products category in the address', () => {
  it('shows the category of the path in the form', async () => {
    await renderProducts('/products/Chairs')

    expect(field('Select Category').value).toBe('Chairs')
    expect(api.lastRequest().params).toMatchObject({ category: 'Chairs' })
  })

  it('puts the chosen category into the path and keeps the focus', async () => {
    const router = await renderProducts()
    change('Select Category', 'Sofas')
    change('Search Product', 'bed')
    const select = field('Select Category')
    act(() => select.focus())

    fireEvent.submit(select.closest('form') as HTMLFormElement)

    await waitFor(() => expect(router.state.location.pathname).toBe('/products/Sofas'))
    expect(params(router.state.location.search)).not.toHaveProperty('category')
    expect(params(router.state.location.search)).toMatchObject({ search: 'bed' })
    await waitFor(() => expect(field('Select Category')).toHaveFocus())
    expect(field('Select Category').value).toBe('Sofas')
  })

  it('leaves the category path when all categories are chosen', async () => {
    const router = await renderProducts('/products/Sofas')
    change('Select Category', 'all')

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/products'))
    expect(field('Select Category').value).toBe('all')
  })

  it('loads again when only the search changes on a category', async () => {
    const router = await renderProducts('/products/Sofas')
    change('Search Product', 'bed')

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() => expect(api.lastRequest().params).toMatchObject({ search: 'bed' }))
    expect(router.state.location.pathname).toBe('/products/Sofas')
  })

  it('resets to all products', async () => {
    const router = await renderProducts('/products/Sofas?search=bed')

    fireEvent.click(screen.getByRole('link', { name: 'Reset' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/products'))
    expect(router.state.location.search).toBe('')
  })

  it('opens an old address under the new one', async () => {
    const router = await renderProducts('/products?category=Sofas&search=bed')

    expect(router.state.location.pathname).toBe('/products/Sofas')
    expect(router.state.location.search).toBe('?search=bed')
  })

  it('says "Page not found" for a category the API does not list', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderApp('/products/Nope')

    await screen.findByRole('heading', { level: 1, name: 'Page not found' })
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })
})
