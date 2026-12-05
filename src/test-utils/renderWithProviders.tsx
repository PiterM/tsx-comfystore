import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { Provider } from 'react-redux'
import { createMemoryRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { createQueryClient } from '../queries/queryClient'
import { setupStore } from '../store/store'
import type { AppStore, RootState } from '../store/store'

// Te same reguły co w aplikacji, tylko bez czekania przed ponowną próbą
export const createTestQueryClient = () => {
  const queryClient = createQueryClient()
  const defaults = queryClient.getDefaultOptions()
  queryClient.setDefaultOptions({ queries: { ...defaults.queries, retryDelay: 0 } })
  return queryClient
}

type Options = {
  preloadedState?: Partial<RootState>
  store?: AppStore
  // Adres początkowy routera w pamięci
  path?: string
  // Dodatkowe trasy, na przykład cel formularza; pod pozostałymi adresami jest `ui`
  routes?: RouteObject[]
}

export const renderWithProviders = (
  ui: ReactElement,
  { preloadedState, store = setupStore(preloadedState), path = '/', routes = [] }: Options = {}
) => {
  const queryClient = createTestQueryClient()
  const router = createMemoryRouter([...routes, { path: '*', element: ui }], {
    initialEntries: [path],
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  )

  return { store, queryClient, router, ...render(<RouterProvider router={router} />, { wrapper }) }
}
