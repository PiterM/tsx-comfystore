import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ordersPage3 from '../../../.docs/ui/html_mockup/orders-all-page3.html?raw'
import { classes, find } from '../../test/mockup'
import { renderWithProviders } from '../../test/renderWithProviders'
import Pagination from './Pagination'

const renderPagination = (page: number, pageCount: number, path = '/products') =>
  renderWithProviders(<Pagination page={page} pageCount={pageCount} />, { path })

const nav = () => screen.getByRole('navigation', { name: 'Pagination' })
const link = (name: string) => within(nav()).getByRole('link', { name })
const content = () =>
  Array.from(nav().firstElementChild?.firstElementChild?.children ?? [], (e) => e.textContent)

describe('Pagination', () => {
  it('is hidden when there is one page or none', () => {
    renderPagination(1, 1)
    renderPagination(1, 0)

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('shows all pages up to three, with the current one marked', () => {
    renderPagination(2, 3)

    expect(content()).toEqual(['Prev', '1', '2', '3', 'Next'])
    expect(link('2')).toHaveAttribute('aria-current', 'page')
    expect(link('1')).not.toHaveAttribute('aria-current')
  })

  it('shows the first, current and last page with gaps for more', () => {
    renderPagination(3, 140)

    expect(content()).toEqual(['Prev', '1', '...', '3', '...', '140', 'Next'])
  })

  it('links to the pages and keeps the other parameters of the address', () => {
    renderPagination(2, 3, '/products?category=Chairs&page=2')

    expect(link('3')).toHaveAttribute('href', '/products?category=Chairs&page=3')
    expect(link('Prev')).toHaveAttribute('href', '/products?category=Chairs&page=1')
    expect(link('Next')).toHaveAttribute('href', '/products?category=Chairs&page=3')
  })

  it.each([
    [1, 'Prev', 'Next'],
    [3, 'Next', 'Prev'],
  ])('on page %i marks "%s" as disabled and does nothing on it', (page, disabled, enabled) => {
    const { router } = renderPagination(page, 3, `/products?page=${page}`)
    const key = router.state.location.key

    fireEvent.click(link(disabled))

    expect(link(disabled)).toHaveAttribute('aria-disabled', 'true')
    expect(link(enabled)).not.toHaveAttribute('aria-disabled')
    expect(router.state.location.key).toBe(key)
  })
})

describe('Pagination matches the mockup', () => {
  it('has the classes of the orders pagination', () => {
    renderPagination(3, 140)
    const expected = find(ordersPage3, 'main > div:last-child')
    // <nav> nadaje znaczenie, a klasy kontenera z makiety są na jego dziecku
    const container = nav().firstElementChild as Element
    const row = (element: Element) => element.firstElementChild as Element

    expect(classes(container)).toEqual(classes(expected))
    expect(classes(row(container))).toEqual(classes(row(expected)))
    expect(Array.from(row(container).children, classes)).toEqual(
      Array.from(row(expected).children, classes)
    )
  })
})
