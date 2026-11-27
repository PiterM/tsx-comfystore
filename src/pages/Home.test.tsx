import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installFakeAdapter } from '../test/fakeAdapter'
import { featuredProducts, productsResponse } from '../test/fixtures/products'
import { renderApp, setupAppTests } from '../test/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

const replyWithProducts = (count: number) =>
  api.replyWith({ status: 200, data: { ...productsResponse, data: featuredProducts(count) } })

const title = () =>
  screen.findByRole('heading', { level: 1, name: 'We are changing the way people shop' })
const carousel = () => screen.queryByRole('region', { name: 'Featured products' })

beforeEach(() => {
  api = installFakeAdapter()
  replyWithProducts(8)
})

afterEach(() => {
  api.restore()
})

describe('Home page', () => {
  it('shows the hero with a link to the products', async () => {
    renderApp()

    await title()
    expect(screen.getByRole('link', { name: 'Our Products' })).toHaveAttribute('href', '/products')
  })

  it('puts the first 5 featured products into the carousel', async () => {
    renderApp()
    await title()

    expect(within(carousel() as HTMLElement).getAllByRole('img')).toHaveLength(5)
    expect(
      within(carousel() as HTMLElement).queryByRole('img', { name: 'Product 6' })
    ).not.toBeInTheDocument()
  })

  it('lists all featured products', async () => {
    renderApp()
    await title()

    expect(screen.getByRole('heading', { level: 2, name: 'Featured Products' })).toBeVisible()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(8)
    expect(api.requests).toHaveLength(1)
  })

  it('shows only the hero when nothing is featured', async () => {
    replyWithProducts(0)
    renderApp()

    await title()
    expect(carousel()).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('shows the error view below the header when loading fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    api.replyWith({ status: 500 })
    renderApp()

    await screen.findByRole('heading', { level: 1, name: 'Something went wrong' })
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })
})
