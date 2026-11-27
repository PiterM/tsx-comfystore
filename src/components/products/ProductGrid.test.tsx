import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { barStool, sofa } from '../../test/fixtures/products'
import { renderWithProviders } from '../../test/renderWithProviders'
import ProductGrid from './ProductGrid'

describe('ProductGrid', () => {
  it('shows a card for every product in the given order', () => {
    renderWithProviders(<ProductGrid products={[sofa, barStool]} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Reclining Sectional Sofa',
      'Bar Stool Set',
    ])
  })

  it('shows the image, the title and the price from the API', () => {
    renderWithProviders(<ProductGrid products={[sofa]} />)

    const image = screen.getByRole('img', { name: 'Reclining Sectional Sofa' })
    expect(image).toHaveAttribute('src', 'https://example.com/sofa.jpg')
    expect(screen.getByText('$129.99')).toBeInTheDocument()
  })

  it('links every card to the product page', () => {
    renderWithProviders(<ProductGrid products={[sofa, barStool]} />)

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/products/1',
      '/products/18',
    ])
  })

  it('loads images only when they come close to the screen', () => {
    renderWithProviders(<ProductGrid products={[sofa]} />)

    expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy')
  })

  it('starts each entry animation 80 ms after the previous one', () => {
    const third = { ...sofa, id: 99 }
    renderWithProviders(<ProductGrid products={[sofa, barStool, third]} />)

    expect(screen.getAllByRole('link').map((link) => link.style.animationDelay)).toEqual([
      '0ms',
      '80ms',
      '160ms',
    ])
  })

  it('renders an empty grid without products', () => {
    renderWithProviders(<ProductGrid products={[]} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

// jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
describe('ProductGrid layout', () => {
  it('wraps a very long title instead of cutting it off', () => {
    renderWithProviders(<ProductGrid products={[sofa]} />)

    expect(screen.getByRole('heading', { level: 3 })).toHaveClass('wrap-break-word')
  })
})
