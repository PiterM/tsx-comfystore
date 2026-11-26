import { isRouteErrorResponse } from 'react-router'
import { ApiError } from '../../api/client'

export type ErrorKind = 'not-found' | 'server' | 'network' | 'unexpected'

const kindOfStatus = (status: number): ErrorKind => {
  if (status === 404) return 'not-found'
  return status >= 500 ? 'server' : 'unexpected'
}

export const getErrorKind = (error: unknown): ErrorKind => {
  if (error instanceof ApiError) {
    // Brak statusu oznacza brak odpowiedzi: sieć albo przekroczony czas
    return error.status === null ? 'network' : kindOfStatus(error.status)
  }
  return isRouteErrorResponse(error) ? kindOfStatus(error.status) : 'unexpected'
}
