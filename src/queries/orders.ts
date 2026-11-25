import { queryOptions } from '@tanstack/react-query'
import { getOrders } from '../api/orders'

const STALE_TIME_MS = 60 * 1000

// Wspólne przedrostki kluczy do unieważniania (po zamówieniu) i usuwania (po wylogowaniu)
export const ordersKeys = {
  all: ['orders'] as const,
  user: (userId: number) => [...ordersKeys.all, userId] as const,
}

export const ordersQuery = (userId: number, page: number) =>
  queryOptions({
    queryKey: [...ordersKeys.user(userId), page],
    queryFn: ({ signal }) => getOrders(page, signal),
    staleTime: STALE_TIME_MS,
  })
