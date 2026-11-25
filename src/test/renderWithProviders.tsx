import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { Provider } from 'react-redux'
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
}

export const renderWithProviders = (
  ui: ReactElement,
  { preloadedState, store = setupStore(preloadedState) }: Options = {}
) => {
  const queryClient = createTestQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  )

  return { store, queryClient, ...render(ui, { wrapper }) }
}
