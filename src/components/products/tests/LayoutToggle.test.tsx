import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import LayoutToggle from '../LayoutToggle'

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
})
