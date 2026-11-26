import { MAX_PRICE_FILTER_CENTS, PRICE_FILTER_STEP_CENTS } from '../config'
import { parseCents } from './formatPrice'
import { parsePositiveInt } from './parsePositiveInt'

// "high", a nie "hight" z makiety, bo tylko ta wartość sortuje w API
const SORT_ORDERS = ['a-z', 'z-a', 'low', 'high'] as const

export type SortOrder = (typeof SORT_ORDERS)[number]

export type ProductFilters = {
  search: string
  company: string
  category: string
  order: SortOrder
  price: number // centy
  shipping: boolean
  page: number
}

const isSortOrder = (value: string | null): value is SortOrder =>
  SORT_ORDERS.some((order) => order === value)

const parsePrice = (value: string | null): number => {
  const cents = parseCents(value ?? '')
  if (cents === null || cents > MAX_PRICE_FILTER_CENTS) return MAX_PRICE_FILTER_CENTS
  // Suwak liczy w pełnych dolarach; inaczej pokazałby inną cenę niż ta, po której filtrujemy
  return cents - (cents % PRICE_FILTER_STEP_CENTS)
}

export const parseProductFilters = (params: URLSearchParams): ProductFilters => {
  const order = params.get('order')

  return {
    search: params.get('search')?.trim() ?? '',
    // Listy firm i kategorii pochodzą z API, więc tutaj nie da się ich zweryfikować
    company: params.get('company')?.trim() || 'all',
    category: params.get('category')?.trim() || 'all',
    order: isSortOrder(order) ? order : 'a-z',
    price: parsePrice(params.get('price')),
    shipping: params.get('shipping') === 'on',
    page: parsePositiveInt(params.get('page')) ?? 1,
  }
}
