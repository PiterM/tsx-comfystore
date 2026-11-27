import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../api/types'
import { installFakeAdapter } from '../test/fakeAdapter'
import { featuredProducts, productsResponse, sofa } from '../test/fixtures/products'
import { renderApp, setupAppTests } from '../test/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

const CATEGORIES = ['all', 'Beds', 'Sofas', 'Kids']
// Liczby produktów w działach; "Kids" jest pusty
const TOTALS: Record<string, number> = { Beds: 3, Sofas: 1, Kids: 0 }

const response = (data: Product[], total = data.length, categories = CATEGORIES) => ({
  status: 200,
  data: {
    data,
    meta: {
      ...productsResponse.meta,
      categories,
      pagination: { page: 1, pageSize: 10, pageCount: total ? 1 : 0, total },
    },
  },
})

const departmentReply = (category: string) => {
  const total = TOTALS[category] ?? 0
  const image = `https://example.com/${category}.jpg`
  return response(total ? [{ ...sofa, attributes: { ...sofa.attributes, image } }] : [], total)
}

type Replies = {
  featured?: number
  categories?: string[]
  department?: (category: string) => ReturnType<typeof departmentReply> | Promise<never>
}

// Polecane i każdy dział to osobne żądania pod tym samym adresem, różnią się parametrami
const reply = ({ featured = 8, categories, department = departmentReply }: Replies = {}) =>
  api.replyWith(({ params }) =>
    params.featured
      ? response(featuredProducts(featured), featured, categories)
      : department(params.category as string)
  )

const title = () => screen.findByRole('heading', { level: 1, name: 'Find a piece for your room' })
const departments = () => screen.getByRole('navigation', { name: 'Departments' })
const bay = (name: RegExp) => within(departments()).getByRole('link', { name })
const photo = (name: RegExp) => bay(name).querySelector('img')

beforeEach(() => {
  api = installFakeAdapter()
  reply()
})

afterEach(() => {
  api.restore()
})

describe('Home page departments', () => {
  it('shows the heading of the rack on its quiet sand ground', async () => {
    renderApp()

    const heading = await title()
    expect(heading).toHaveClass('text-tertiary', 'dark:text-primary')
    expect(heading.closest('section')).toHaveClass('bg-hero')
    expect(
      screen.getByText('Browse by department or start with the featured pieces.')
    ).toBeInTheDocument()
  })

  it('has a bay for every category of the API, leading to its list', async () => {
    renderApp()
    await title()

    const links = within(departments()).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/products?category=Beds',
      '/products?category=Sofas',
      '/products?category=Kids',
    ])
  })

  it('shows the photo and the number of products of every department', async () => {
    renderApp()
    await title()

    await waitFor(() => expect(bay(/^Beds/)).toHaveAccessibleName('Beds 3 products'))
    expect(photo(/^Beds/)).toHaveAttribute('src', 'https://example.com/Beds.jpg')
    // Zdjęcie tylko ozdabia: nazwę działu i liczbę mówi tekst linku
    expect(photo(/^Beds/)).toHaveAttribute('alt', '')
    await waitFor(() => expect(bay(/^Sofas/)).toHaveAccessibleName('Sofas 1 product'))
  })

  it('shows zero and no photo for an empty department', async () => {
    renderApp()
    await title()

    await waitFor(() => expect(bay(/^Kids/)).toHaveAccessibleName('Kids 0 product'))
    expect(photo(/^Kids/)).toBeNull()
  })

  // Wyróżnione stoją tuż niżej na półce, więc to samo zdjęcie byłoby widać dwa razy
  it('prefers the photo of a product that is not on the featured shelf', async () => {
    const product = (id: number, featured: boolean): Product => ({
      id,
      attributes: { ...sofa.attributes, featured, image: `https://example.com/${id}.jpg` },
    })
    reply({ department: () => response([product(1, true), product(2, false)], 2) })
    renderApp()
    await title()

    await waitFor(() => expect(photo(/^Beds/)).toHaveAttribute('src', 'https://example.com/2.jpg'))
  })

  it('names the departments before their data arrives', async () => {
    reply({ department: () => new Promise<never>(() => {}) })
    renderApp()
    await title()

    expect(bay(/^Beds/)).toHaveAccessibleName('Beds')
    expect(bay(/^Beds/).querySelector('.shimmer')).not.toBeNull()
  })

  it('still leads to the list of a department whose data fails', async () => {
    reply({
      department: (category) =>
        category === 'Beds' ? Promise.resolve({ status: 500 } as never) : departmentReply(category),
    })
    renderApp()
    await title()

    await waitFor(() => expect(bay(/^Sofas/)).toHaveAccessibleName('Sofas 1 product'))
    await waitFor(() => expect(bay(/^Beds/).querySelector('.shimmer')).toBeNull())
    expect(bay(/^Beds/)).toHaveAccessibleName('Beds')
    expect(bay(/^Beds/)).toHaveAttribute('href', '/products?category=Beds')
    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument()
  })

  it('opens the list of a department from the cache', async () => {
    const { router } = renderApp()
    await title()
    await waitFor(() => expect(bay(/^Beds/)).toHaveAccessibleName('Beds 3 products'))
    const sent = api.requests.length

    fireEvent.click(bay(/^Beds/))

    await screen.findByRole('heading', { level: 1, name: 'Products' })
    expect(router.state.location.search).toBe('?category=Beds')
    expect(api.requests).toHaveLength(sent)
  })
})

describe('Home page featured shelf', () => {
  it('lists all featured products', async () => {
    renderApp()
    await title()

    expect(screen.getByRole('heading', { level: 2, name: 'Featured' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(8)
    // Polecane i po jednym żądaniu na dział
    await waitFor(() => expect(api.requests).toHaveLength(4))
  })

  // jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
  it('has four columns on a wide screen', async () => {
    renderApp()
    await title()

    const grid = screen.getAllByRole('heading', { level: 3 })[0]?.closest('a')?.parentElement
    expect(grid).toHaveClass('lg:grid-cols-4')
  })

  it('is hidden when nothing is featured', async () => {
    reply({ featured: 0 })
    renderApp()

    await title()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(within(departments()).getAllByRole('link')).toHaveLength(3)
  })
})

describe('Home page', () => {
  it('shows the error view below the header when loading fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    api.replyWith({ status: 500 })
    renderApp()

    await screen.findByRole('heading', { level: 1, name: 'Something went wrong' })
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })
})
