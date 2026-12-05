import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { barStool, sofa } from '../../../test-utils/fixtures/products'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import ProductGrid from '../ProductGrid'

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

  it('puts the company and the number of colors on the tag', () => {
    renderWithProviders(<ProductGrid products={[sofa, barStool]} />)
    const [first, second] = screen.getAllByRole('link')

    expect(first).toHaveTextContent('Artifex')
    expect(first).toHaveTextContent('2 colors')
    expect(second).toHaveTextContent('1 color')
    expect(second).not.toHaveTextContent('1 colors')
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

  it('shows all cards at once, without a delay between them', () => {
    renderWithProviders(<ProductGrid products={[sofa, barStool]} />)

    expect(screen.getAllByRole('link').map((link) => link.style.animationDelay)).toEqual(['', ''])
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
    expect(screen.getByText('Artifex')).toHaveClass('wrap-break-word')
  })

  it('shows the price in gold, which turns dark on the tag', () => {
    renderWithProviders(<ProductGrid products={[sofa]} />)

    expect(screen.getByText('$129.99')).toHaveClass('text-secondary', 'group-hover:text-accent')
  })

  it('turns the tag gold on hover and keyboard focus', () => {
    renderWithProviders(<ProductGrid products={[sofa]} />)
    const tag = screen.getByRole('heading', { level: 3 }).parentElement

    expect(screen.getByRole('link')).toHaveClass('group')
    expect(tag).toHaveClass('group-hover:bg-secondary', 'group-focus-visible:bg-secondary')
  })
})
