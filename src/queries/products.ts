import { queryOptions } from '@tanstack/react-query'
import { getFeaturedProducts, getProduct, getProducts } from '../api/products'
import type { ProductFilters } from '../utils/productFilters'

const STALE_TIME_MS = 5 * 60 * 1000

export const featuredProductsQuery = () =>
  queryOptions({
    queryKey: ['products', 'featured'],
    queryFn: ({ signal }) => getFeaturedProducts(signal),
    staleTime: STALE_TIME_MS,
  })

export const productsListQuery = (filters: ProductFilters) =>
  queryOptions({
    queryKey: ['products', 'list', filters],
    queryFn: ({ signal }) => getProducts(filters, signal),
    staleTime: STALE_TIME_MS,
  })

export const productQuery = (id: number) =>
  queryOptions({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => getProduct(id, signal),
    staleTime: STALE_TIME_MS,
  })
