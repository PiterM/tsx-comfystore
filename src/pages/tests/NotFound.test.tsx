import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../../test-utils/renderWithProviders'
import NotFound from '../NotFound'

describe('NotFound page', () => {
  it('shows "Page not found" and leads back home', () => {
    renderWithProviders(<NotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
    expect(document.title).toBe('Page not found · ComfyStore')
  })
})
