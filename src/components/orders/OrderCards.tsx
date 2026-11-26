import type { Order } from '../../api/types'
import Card from '../ui/Card'
import { entryDelay } from '../ui/entryDelay'
import PageContainer from '../ui/PageContainer'
import { ORDER_FIELDS, orderValues } from './orderFields'

type OrderCardsProps = {
  orders: Order[]
}

// Poniżej szerokości "sm" zamiast tabeli
const OrderCards = ({ orders }: OrderCardsProps) => (
  <PageContainer className="space-y-4 sm:hidden">
    {orders.map((order, index) => {
      const values = orderValues(order)
      return (
        <Card key={order.id} style={entryDelay(index)} className="animate-entry p-4">
          <dl className="space-y-2">
            {ORDER_FIELDS.map(({ key, label, className }) => (
              <div key={key} className="flex justify-between gap-4">
                <dt className="font-sans text-xs font-medium tracking-wider text-surface uppercase dark:text-surface/90">
                  {label}
                </dt>
                <dd className={`min-w-0 text-right font-sans wrap-break-word ${className}`}>
                  {values[key]}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )
    })}
  </PageContainer>
)

export default OrderCards
