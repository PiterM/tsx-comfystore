import { apiClient } from './client'
import type { OrderPayload, OrdersResponse } from './types'

export const getOrders = async (page: number, signal?: AbortSignal) => {
  const { data } = await apiClient.get<OrdersResponse>('/orders', { params: { page }, signal })
  return data
}

// Nic nie zwraca: kształt odpowiedzi jest niepewny, a aplikacji wystarcza informacja o sukcesie
export const createOrder = async (payload: OrderPayload): Promise<void> => {
  await apiClient.post('/orders', { data: payload })
}
