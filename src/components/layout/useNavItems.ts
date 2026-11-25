import { useAppSelector } from '../../store/hooks'
import { selectUser } from '../../store/userSlice'

type NavItem = {
  to: string
  label: string
  requiresUser?: boolean
}

// Jedna lista dla menu na komputer i telefon
const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/cart', label: 'Cart' },
  { to: '/checkout', label: 'Checkout', requiresUser: true },
  { to: '/orders', label: 'Orders', requiresUser: true },
]

export const useNavItems = () => {
  const user = useAppSelector(selectUser)
  return NAV_ITEMS.filter((item) => user || !item.requiresUser)
}
