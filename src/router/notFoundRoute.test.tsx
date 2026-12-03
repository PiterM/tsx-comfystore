import { screen } from '@testing-library/react'
import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '../test/renderWithProviders'
import { routes } from './router'

const find = (tree: RouteObject[], path: string): RouteObject | undefined => {
  for (const route of tree) {
    const found = route.path === path ? route : find(route.children ?? [], path)
    if (found) return found
  }
  return undefined
}

describe('catch-all route', () => {
  // Loader rzuca 404, więc widok rysuje granica błędu tej trasy
  it('has an error boundary that shows the "not found" view', () => {
    const ErrorBoundary = find(routes, '*')?.ErrorBoundary
    if (!ErrorBoundary) throw new Error('The catch-all route has no error boundary')

    renderWithProviders(<ErrorBoundary />)

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
  })
})
