import { apiClient } from './client'
import type { OrderPayload, OrdersResponse } from './types'

// API zwraca zamówienia od najnowszych, a parametr "sort" pomija (sprawdzone na żywo)
export const getOrders = async (page: number, signal?: AbortSignal) => {
  const { data } = await apiClient.get<OrdersResponse>('/orders', { params: { page }, signal })
  return data
}

// Nic nie zwraca: aplikacji wystarcza informacja o sukcesie. Odpowiedź jest płaska, inaczej niż
// w pozostałych punktach API.
export const createOrder = async (payload: OrderPayload): Promise<void> => {
  await apiClient.post('/orders', { data: payload })
}
