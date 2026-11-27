import type { Order } from '../../api/types'
import { formatDateParts } from '../../utils/formatDate'
import PageContainer from '../ui/PageContainer'
import { ORDER_FIELDS, orderValues } from './orderFields'

// Mniejsze niż w makiecie poniżej "md", żeby wszystkie kolumny się tam zmieściły
const CELL = 'px-3 py-3 md:px-4'

// Słowo dłuższe niż 20 znaków nie zmieści się w kolumnie, więc wolno je przeciąć. Krótszych nie:
// przy "wrap-anywhere" dla wszystkich przeglądarka ściskała kolumny i dzieliła zwykłe słowa.
const TOO_LONG_WORD = /\S{21}/

const wrapping = (value: string | number, nowrap: boolean) => {
  if (nowrap) return 'whitespace-nowrap'
  return TOO_LONG_WORD.test(String(value)) ? 'wrap-anywhere' : ''
}

// Data łamie się tylko po godzinie, nie na przykład między miesiącem a dniem
const BreakableDate = ({ value }: { value: string }) => {
  const parts = formatDateParts(value)
  if (!parts) return null

  return (
    <>
      <span className="whitespace-nowrap">{parts.time} -</span>{' '}
      <span className="whitespace-nowrap">{parts.day}</span>
    </>
  )
}

type OrdersTableProps = {
  orders: Order[]
}

// Od szerokości "sm"; na węższych ekranach te same dane pokazują karty.
// "overflow-y-hidden": "overflow-x-auto" włącza przewijanie także w pionie, którego tabela
// nie potrzebuje i które nie może migać pionowym suwakiem (SPEC.md 9.8).
const OrdersTable = ({ orders }: OrdersTableProps) => (
  <PageContainer className="hidden overflow-x-auto overflow-y-hidden sm:block">
    <table className="min-w-full">
      <thead>
        <tr className="border-b border-surface/20 text-left font-sans text-xs font-medium tracking-wider text-surface uppercase dark:text-surface/90">
          {ORDER_FIELDS.map(({ key, label }) => (
            <th key={key} scope="col" className={CELL}>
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
              className={`animate-entry ${index % 2 ? 'bg-surface/5 dark:bg-surface/10' : ''}`}
            >
              {ORDER_FIELDS.map(({ key, className, nowrap }) => (
                <td
                  key={key}
                  className={`${CELL} font-sans ${className} ${wrapping(values[key], nowrap)}`}
                >
                  {key === 'date' ? (
                    <BreakableDate value={order.attributes.createdAt} />
                  ) : (
                    values[key]
                  )}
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
