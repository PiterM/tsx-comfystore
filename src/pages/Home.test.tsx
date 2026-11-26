import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mockup from '../../.docs/ui/html_mockup/index.html?raw'
import App from '../App'
import { createGetContext } from '../router/context'
import { routes } from '../router/router'
import { setupStore } from '../store/store'
import { installFakeAdapter } from '../test/fakeAdapter'
import { featuredProducts, productsResponse } from '../test/fixtures/products'
import { find, shape } from '../test/mockup'
import type { Shape } from '../test/mockup'
import { createTestQueryClient } from '../test/renderWithProviders'

let api: ReturnType<typeof installFakeAdapter>

const replyWithProducts = (count: number) =>
  api.replyWith({ status: 200, data: { ...productsResponse, data: featuredProducts(count) } })

const renderHome = () => {
  const dependencies = { store: setupStore(), queryClient: createTestQueryClient() }
  const router = createMemoryRouter(routes, { getContext: createGetContext(dependencies) })
  render(<App {...dependencies} router={router} />)
}

const title = () =>
  screen.findByRole('heading', { level: 1, name: 'We are changing the way people shop' })
const carousel = () => screen.queryByRole('region', { name: 'Featured products' })

beforeEach(() => {
  api = installFakeAdapter()
  replyWithProducts(8)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
})

describe('Home page', () => {
  it('shows the hero with a link to the products', async () => {
    renderHome()

    await title()
    expect(screen.getByRole('link', { name: 'Our Products' })).toHaveAttribute('href', '/products')
  })

  it('puts the first 5 featured products into the carousel', async () => {
    renderHome()
    await title()

    expect(within(carousel() as HTMLElement).getAllByRole('img')).toHaveLength(5)
    expect(
      within(carousel() as HTMLElement).queryByRole('img', { name: 'Product 6' })
    ).not.toBeInTheDocument()
  })

  it('lists all featured products', async () => {
    renderHome()
    await title()

    expect(screen.getByRole('heading', { level: 2, name: 'Featured Products' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(8)
    expect(api.requests).toHaveLength(1)
  })

  it('shows only the hero when nothing is featured', async () => {
    replyWithProducts(0)
    renderHome()

    await title()
    expect(carousel()).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('shows the error view below the header when loading fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    api.replyWith({ status: 500 })
    renderHome()

    await screen.findByRole('heading', { level: 1, name: 'Something went wrong' })
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })
})

// Zamierzone różnice względem makiety
const SLIDE_FOCUS = [
  'focus-visible:outline-2',
  'focus-visible:-outline-offset-2',
  'focus-visible:outline-secondary',
]

const children = (node: Shape | undefined) => node?.children ?? []

const portedHero = () => {
  const hero = shape(find(mockup, 'main > section:first-of-type'))
  const track = children(children(children(hero)[1])[0])[0]
  // Karuzela przycina obraz, więc domyślna ramka fokusu byłaby niewidoczna
  for (const slide of children(track)) {
    slide.classes = [...(slide.classes ?? []), ...SLIDE_FOCUS].sort()
  }
  return hero
}

const portedFeatured = () => {
  const featured = shape(find(mockup, 'main > section:last-of-type'))
  // Te same różnice co w karcie produktu (zadanie 4.1)
  for (const card of children(children(featured)[2])) {
    card.classes = card.classes?.filter((name) => name !== 'hover:-translate-y-0.5')
    const heading = children(children(card)[1])[0] as Shape
    heading.classes = [...(heading.classes ?? []), 'wrap-break-word'].sort()
  }
  return featured
}

describe('Home page matches the mockup', () => {
  const sections = async () => {
    renderHome()
    await title()
    return Array.from(screen.getByRole('main').querySelectorAll(':scope > section'))
  }

  it('has the structure and classes of the hero and the carousel', async () => {
    const [hero] = await sections()

    expect(shape(hero as Element)).toEqual(portedHero())
    expect(hero?.firstElementChild?.textContent).toBe(
      find(mockup, 'main > section:first-of-type > div').textContent?.replace(/\n\s*/g, '')
    )
  })

  it('has the structure and classes of the featured products', async () => {
    const [, featured] = await sections()

    expect(shape(featured as Element)).toEqual(portedFeatured())
  })
})
