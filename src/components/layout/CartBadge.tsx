import { Link } from 'react-router'
import { selectCartTotals } from '../../store/cartSlice'
import { useAppSelector } from '../../store/hooks'
import CartIcon from '../icons/CartIcon'
import { TAG_ICON } from '../ui/tagMark'

const CartBadge = () => {
  const { numItemsInCart } = useAppSelector(selectCartTotals)

  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${numItemsInCart} ${numItemsInCart === 1 ? 'item' : 'items'}`}
      className={`relative ${TAG_ICON}`}
    >
      <CartIcon className="h-6 w-6" />
      {/* Obrys w ciemnym motywie: złoty licznik widać także na złotym tle po najechaniu */}
      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent font-sans text-[10px] leading-none font-semibold text-primary dark:bg-secondary dark:text-accent dark:ring-1 dark:ring-accent">
        {numItemsInCart}
      </span>
    </Link>
  )
}

export default CartBadge
