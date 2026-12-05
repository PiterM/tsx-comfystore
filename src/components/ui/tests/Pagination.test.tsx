import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import Pagination from '../Pagination'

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

// jsdom nie liczy wyglądu, więc sprawdzamy klasy, od których on zależy
describe('Pagination position', () => {
  it('is centered on a phone and stays at the right edge from "sm"', () => {
    renderPagination(2, 3)
    const row = nav().firstElementChild

    expect(row).toHaveClass('justify-center', 'sm:justify-end')
    expect(row).not.toHaveClass('justify-end')
  })
})

describe('Pagination disabled look', () => {
  it.each([
    [1, 'Prev', 'Next'],
    [3, 'Next', 'Prev'],
  ])('on page %i fades "%s" and shows no hover or click cursor', (page, disabled, enabled) => {
    renderPagination(page, 3, `/products?page=${page}`)

    expect(link(disabled)).toHaveClass('text-surface/50', 'cursor-not-allowed')
    expect(link(disabled)).not.toHaveClass('hover:bg-surface/10')
    expect(link(enabled)).toHaveClass('text-surface', 'hover:bg-surface/10')
    expect(link(enabled)).not.toHaveClass('text-surface/50', 'cursor-not-allowed')
  })

  it('does not fade "Prev" and "Next" in the middle', () => {
    renderPagination(2, 3)

    for (const name of ['Prev', 'Next']) {
      expect(link(name)).not.toHaveClass('text-surface/50', 'cursor-not-allowed')
    }
  })
})
