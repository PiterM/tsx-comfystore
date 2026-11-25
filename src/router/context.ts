import type { QueryClient } from '@tanstack/react-query'
import { createContext, RouterContextProvider } from 'react-router'
import type { AppStore } from '../store/store'

export type AppDependencies = {
  store: AppStore
  queryClient: QueryClient
}

// Loadery, akcje i middleware biorą zależności stąd, a nie z globalnych instancji
export const appContext = createContext<AppDependencies>()

export const createGetContext = (dependencies: AppDependencies) => () => {
  const context = new RouterContextProvider()
  context.set(appContext, dependencies)
  return context
}
