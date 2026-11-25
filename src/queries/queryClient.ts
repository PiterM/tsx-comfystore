import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/client'

// Błąd 4xx nie zniknie po ponownej próbie
const isClientError = (error: Error) =>
  error instanceof ApiError && error.status !== null && error.status >= 400 && error.status < 500

// Funkcja zamiast gotowej instancji, żeby aplikacja i każdy test miały własny cache
export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => failureCount < 1 && !isClientError(error),
        // Domyślnie zapytanie offline czeka na sieć; tu ma od razu zgłosić błąd
        networkMode: 'always',
      },
    },
  })
