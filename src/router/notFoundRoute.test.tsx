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
  // Loader rzuca 404, więc zwykle widok rysuje granica błędu. Komponent trasy ma pokazywać ten sam.
  it('has a component that shows the "not found" view', () => {
    const Component = find(routes, '*')?.Component
    if (!Component) throw new Error('The catch-all route has no component')

    renderWithProviders(<Component />)

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
  })
})
