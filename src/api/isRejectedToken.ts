import { ApiError } from './client'

// 403 na zamówieniach oznacza to samo co 401: token nie daje już dostępu (SPEC.md 6.1)
export const isRejectedToken = (error: unknown) =>
  error instanceof ApiError && (error.status === 401 || error.status === 403)
