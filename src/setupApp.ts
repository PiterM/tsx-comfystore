import { setTokenGetter } from './api/client'
import { createQueryClient } from './queries/queryClient'
import type { AppDependencies } from './router/context'
import { setupPersistentStore } from './store/persistence'
import { selectToken } from './store/userSlice'

// Tworzy i łączy zależności aplikacji
export const setupApp = (): AppDependencies => {
  const store = setupPersistentStore()
  // Klient API nie importuje store, więc dostaje token z zewnątrz
  setTokenGetter(() => selectToken(store.getState()))

  return { store, queryClient: createQueryClient() }
}
