import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import listPage from '../../../.docs/ui/html_mockup/products-list.html?raw'
import { classes, find } from '../../test/mockup'
import { renderWithProviders } from '../../test/renderWithProviders'
import LayoutToggle from './LayoutToggle'

const grid = () => screen.getByRole('button', { name: 'Grid view' })
const list = () => screen.getByRole('button', { name: 'List view' })

describe('LayoutToggle', () => {
  it('marks the current layout', () => {
    renderWithProviders(<LayoutToggle />)

    expect(grid()).toHaveAttribute('aria-pressed', 'true')
    expect(list()).toHaveAttribute('aria-pressed', 'false')
  })

  it('changes the layout in the store, without touching the address', () => {
    const { store, router } = renderWithProviders(<LayoutToggle />, { path: '/products' })

    fireEvent.click(list())

    expect(store.getState().user.productsLayout).toBe('list')
    expect(list()).toHaveAttribute('aria-pressed', 'true')
    expect(router.state.location.search).toBe('')

    fireEvent.click(grid())
    expect(store.getState().user.productsLayout).toBe('grid')
  })

  it('has the classes of the mockup with the list selected', () => {
    const { container } = renderWithProviders(<LayoutToggle />)
    fireEvent.click(list())
    const expected = find(listPage, 'main > div:nth-child(2) > div')
    const toggle = container.firstElementChild as Element

    expect(classes(toggle)).toEqual(classes(expected))
    expect(Array.from(toggle.children, classes)).toEqual(Array.from(expected.children, classes))
  })
})
