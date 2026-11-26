import type { Order } from '../../api/types'
import { formatDate } from '../../utils/formatDate'

// Wspólne dla tabeli i kart. "className" pochodzi z makiet; "nowrap" dotyczy tylko tabeli.
// Makiety nie zawijają żadnej komórki i przez to tabela poniżej ok. 900 px dostaje suwak,
// więc zawija się wszystko poza liczbami (SPEC.md 9.8).
export const ORDER_FIELDS = [
  {
    key: 'name',
    label: 'Name',
    className: 'font-medium text-tertiary dark:text-primary',
    nowrap: false,
  },
  { key: 'address', label: 'Address', className: 'text-surface', nowrap: false },
  { key: 'products', label: 'Products', className: 'text-surface', nowrap: true },
  { key: 'cost', label: 'Cost', className: 'font-semibold text-secondary', nowrap: true },
  { key: 'date', label: 'Date', className: 'text-sm text-surface', nowrap: false },
] as const

export const orderValues = ({ attributes }: Order) => ({
  name: attributes.name,
  address: attributes.address,
  products: attributes.numItemsInCart,
  cost: attributes.orderTotal,
  date: formatDate(attributes.createdAt),
})
