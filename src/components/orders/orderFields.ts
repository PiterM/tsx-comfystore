import type { Order } from '../../api/types'
import { formatDate } from '../../utils/formatDate'

// Wspólne dla tabeli i kart. Klasy tekstu pochodzą z makiet.
export const ORDER_FIELDS = [
  { key: 'name', label: 'Name', className: 'font-medium text-tertiary dark:text-primary' },
  { key: 'address', label: 'Address', className: 'text-surface' },
  { key: 'products', label: 'Products', className: 'text-surface' },
  { key: 'cost', label: 'Cost', className: 'font-semibold text-secondary' },
  { key: 'date', label: 'Date', className: 'text-sm text-surface' },
] as const

export const orderValues = ({ attributes }: Order) => ({
  name: attributes.name,
  address: attributes.address,
  products: attributes.numItemsInCart,
  cost: attributes.orderTotal,
  date: formatDate(attributes.createdAt),
})
