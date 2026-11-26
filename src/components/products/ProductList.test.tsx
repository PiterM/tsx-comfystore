import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import listPage from '../../../.docs/ui/html_mockup/products-list.html?raw'
import { barStool, sofa } from '../../test/fixtures/products'
import { find, shape } from '../../test/mockup'
import type { Shape } from '../../test/mockup'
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

  it('has the structure and classes of the mockup', () => {
    const { container } = renderWithProviders(
      <ProductList products={[sofa]} className="mx-auto max-w-7xl px-4 py-8 sm:px-6" />
    )
    const list = container.firstElementChild as Element
    const expected = find(listPage, 'main > div:nth-child(4)')
    const row = shape(expected.firstElementChild as Element)
    // Bardzo długie słowo w tytule ma się zawinąć, a nie wypchnąć ceny poza wiersz
    const text = row.children?.[1] as Shape
    text.classes = [...(text.classes ?? []), 'min-w-0'].sort()
    const title = text.children?.[0] as Shape
    title.classes = [...(title.classes ?? []), 'wrap-break-word'].sort()
    // To samo z nazwą firmy
    const company = text.children?.[1] as Shape
    company.classes = [...(company.classes ?? []), 'wrap-break-word'].sort()

    expect(shape(list).classes).toEqual(shape(expected).classes)
    expect(shape(list.firstElementChild as Element)).toEqual(row)
  })
})
