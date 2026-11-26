import type { Order } from '../../api/types'
import { entryDelay } from '../ui/entryDelay'
import PageContainer from '../ui/PageContainer'
import { ORDER_FIELDS, orderValues } from './orderFields'

type OrdersTableProps = {
  orders: Order[]
}

// Od szerokości "sm"; na węższych ekranach te same dane pokazują karty
const OrdersTable = ({ orders }: OrdersTableProps) => (
  <PageContainer className="hidden overflow-x-auto sm:block">
    <table className="min-w-full">
      <thead>
        <tr className="border-b border-surface/20 text-left font-sans text-xs font-medium tracking-wider text-surface uppercase dark:text-surface/90">
          {ORDER_FIELDS.map(({ key, label }) => (
            <th key={key} scope="col" className="px-4 py-3">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.map((order, index) => {
          const values = orderValues(order)
          return (
            <tr
              key={order.id}
              style={entryDelay(index)}
              className={`animate-entry ${index % 2 ? 'bg-surface/5 dark:bg-surface/10' : ''}`}
            >
              {ORDER_FIELDS.map(({ key, className }) => (
                <td key={key} className={`px-4 py-3 font-sans whitespace-nowrap ${className}`}>
                  {values[key]}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  </PageContainer>
)

export default OrdersTable
