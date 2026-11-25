import { Link } from 'react-router'
import { selectCartTotals } from '../../store/cartSlice'
import { useAppSelector } from '../../store/hooks'
import CartIcon from '../icons/CartIcon'

const CartBadge = () => {
  const { numItemsInCart } = useAppSelector(selectCartTotals)

  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${numItemsInCart} ${numItemsInCart === 1 ? 'item' : 'items'}`}
      className="relative text-tertiary transition-colors hover:text-accent dark:text-primary dark:hover:text-secondary"
    >
      <CartIcon className="h-6 w-6" />
      <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent font-sans text-[10px] leading-none font-semibold text-primary dark:bg-secondary dark:text-accent">
        {numItemsInCart}
      </span>
    </Link>
  )
}

export default CartBadge
