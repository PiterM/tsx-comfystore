import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { barStool, sofa } from '../../../test-utils/fixtures/products'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import ProductList from '../ProductList'

describe('ProductList', () => {
  it('shows image, title, company, price and a link for every product', () => {
    renderWithProviders(<ProductList products={[sofa, barStool]} />)

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/products/1',
      '/products/18',
    ])
    expect(screen.getByRole('img', { name: 'Bar Stool Set' })).toHaveAttribute(
      'src',
      'https://example.com/stool.jpg'
    )
    expect(screen.getByText('Modenza')).toBeInTheDocument()
    expect(screen.getByText('$32.99')).toBeInTheDocument()
  })

  it('shows all rows at once, without a delay between them', () => {
    renderWithProviders(<ProductList products={[sofa, barStool]} />)

    expect(screen.getAllByRole('link').map((link) => link.style.animationDelay)).toEqual(['', ''])
  })
})

// jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
describe('ProductList layout', () => {
  it('wraps a very long title or company name instead of pushing the price out', () => {
    renderWithProviders(<ProductList products={[sofa]} />)
    const heading = screen.getByRole('heading', { level: 3 })

    expect(heading).toHaveClass('wrap-break-word')
    expect(screen.getByText('Artifex')).toHaveClass('wrap-break-word')
    expect(heading.parentElement).toHaveClass('min-w-0')
  })
})
