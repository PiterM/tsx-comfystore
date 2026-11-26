import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Provider } from 'react-redux'
import type { RouterProviderProps } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import AppToasts from './components/layout/AppToasts'
import type { AppDependencies } from './router/context'

type Props = AppDependencies & {
  router: RouterProviderProps['router']
}

// Zależności przychodzą z zewnątrz, żeby testy mogły podać własne
const App = ({ store, queryClient, router }: Props) => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <AppToasts />
      <ReactQueryDevtools />
    </QueryClientProvider>
  </Provider>
)

export default App
