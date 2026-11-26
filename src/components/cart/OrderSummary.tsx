import { selectCartTotals } from '../../store/cartSlice'
import { useAppSelector } from '../../store/hooks'
import { formatPrice } from '../../utils/formatPrice'
import Card from '../ui/Card'

const ROW = 'flex justify-between py-2 font-sans text-surface'

// Kwoty koszyka; ta sama karta jest na stronie koszyka i zamówienia
const OrderSummary = () => {
  const { subtotal, shipping, tax, orderTotal } = useAppSelector(selectCartTotals)

  return (
    <Card className="p-6">
      <div className={ROW}>
        <span>Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className={ROW}>
        <span>Shipping</span>
        <span>{formatPrice(shipping)}</span>
      </div>
      <div className={`${ROW} border-b border-surface/20`}>
        <span>Tax</span>
        <span>{formatPrice(tax)}</span>
      </div>
      <div className="flex justify-between py-3 font-sans font-bold text-tertiary dark:text-primary">
        <span>Order Total</span>
        <span className="text-secondary">{formatPrice(orderTotal)}</span>
      </div>
    </Card>
  )
}

export default OrderSummary
