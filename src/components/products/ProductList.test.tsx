import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { barStool, sofa } from '../../test/fixtures/products'
import { renderWithProviders } from '../../test/renderWithProviders'
import ProductList from './ProductList'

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

  it('staggers the entry animation', () => {
    renderWithProviders(<ProductList products={[sofa, barStool]} />)

    expect(screen.getAllByRole('link').map((link) => link.style.animationDelay)).toEqual([
      '0ms',
      '80ms',
    ])
  })
})
