import type { ProductFilters } from '../utils/productFilters'
import { apiClient } from './client'
import type { ProductResponse, ProductsResponse } from './types'

export const getFeaturedProducts = async (signal?: AbortSignal) => {
  const { data } = await apiClient.get<ProductsResponse>('/products', {
    params: { featured: true },
    signal,
  })
  return data
}

export const getProducts = async (
  { shipping, ...filters }: ProductFilters,
  signal?: AbortSignal
) => {
  const { data } = await apiClient.get<ProductsResponse>('/products', {
    // API filtruje po "shipping" przy dowolnej wartości, więc bez zaznaczenia go pomijamy
    params: shipping ? { ...filters, shipping: 'on' } : filters,
    signal,
  })
  return data
}

export const getProduct = async (id: number, signal?: AbortSignal) => {
  const { data } = await apiClient.get<ProductResponse>(`/products/${id}`, { signal })
  return data
}
