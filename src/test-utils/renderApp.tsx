import { act, render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, vi } from 'vitest'
import App from '../App'
import { createGetContext } from '../router/context'
import { routes } from '../router/router'
import { setupStore } from '../store/store'
import { createTestQueryClient } from './renderWithProviders'

type Options = {
  store?: ReturnType<typeof setupStore>
  queryClient?: ReturnType<typeof createTestQueryClient>
  // Drzewo tras, np. z podstawionym loaderem
  tree?: RouteObject[]
}

// Prawdziwa aplikacja z routerem w pamięci. "element" jest dla testów, które same ją rysują.
export const createTestApp = (
  path = '/',
  { store = setupStore(), queryClient = createTestQueryClient(), tree = routes }: Options = {}
) => {
  const router = createMemoryRouter(tree, {
    initialEntries: [path],
    getContext: createGetContext({ store, queryClient }),
  })
  const element = <App store={store} queryClient={queryClient} router={router} />

  return { store, queryClient, router, element }
}

export const renderApp = (path?: string, options?: Options) => {
  const app = createTestApp(path, options)
  render(app.element)
  return app
}

// Wywoływane na początku pliku testów całej aplikacji: przygotowanie i sprzątanie po każdym teście
export const setupAppTests = () => {
  beforeEach(() => {
    // jsdom nie implementuje przewijania, a router przewija po każdej nawigacji
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    delete document.documentElement.dataset.theme
    act(() => toast.dismiss())
  })
}
