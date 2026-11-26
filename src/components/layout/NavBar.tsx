import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import MenuIcon from '../icons/MenuIcon'
import CartBadge from './CartBadge'
import Logo from './Logo'
import MobileMenu from './MobileMenu'
import ThemeToggle from './ThemeToggle'
import { useNavItems } from './useNavItems'

const MOBILE_MENU_ID = 'mobile-menu'

const LINK_CLASSES = 'px-3 py-2 text-sm font-sans transition-colors border-b-2'
const IDLE_CLASSES =
  'border-transparent font-medium text-tertiary/80 hover:text-accent dark:text-primary/70 dark:hover:text-secondary'
const ACTIVE_CLASSES =
  'border-accent text-accent font-semibold dark:border-secondary dark:text-secondary'

const NavBar = () => {
  const items = useNavItems()
  const { key } = useLocation()
  const [menu, setMenu] = useState({ isOpen: false, locationKey: key })

  // Menu zamyka też każda inna nawigacja (logo, koszyk, "wstecz"). Stan poprawiamy podczas
  // renderowania, bez efektu; porównanie samego klucza przy otwarciu nie wystarczy, bo "wstecz"
  // przywraca stary klucz.
  if (menu.locationKey !== key) setMenu({ isOpen: false, locationKey: key })

  const setOpen = (isOpen: boolean) => setMenu({ isOpen, locationKey: key })

  const menuButton = useRef<HTMLButtonElement>(null)
  // Po linku i po "Escape" menu znika razem z elementem, który miał fokus, więc fokus wraca na
  // przycisk, który je otworzył
  const closeToButton = () => {
    setOpen(false)
    menuButton.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && menu.isOpen) closeToButton()
  }

  return (
    <div
      // Obejmuje przycisk i menu, więc "Escape" działa, gdy fokus jest w nagłówku
      onKeyDown={handleKeyDown}
      className="border-b border-surface/20 bg-primary dark:border-surface/10 dark:bg-accent"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {items.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${LINK_CLASSES} ${isActive ? ACTIVE_CLASSES : IDLE_CLASSES}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />
            <CartBadge />
            <button
              ref={menuButton}
              type="button"
              aria-label="Menu"
              aria-expanded={menu.isOpen}
              aria-controls={menu.isOpen ? MOBILE_MENU_ID : undefined}
              onClick={() => setOpen(!menu.isOpen)}
              className="text-tertiary lg:hidden dark:text-primary"
            >
              <MenuIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
      {menu.isOpen && <MobileMenu id={MOBILE_MENU_ID} onNavigate={closeToButton} />}
    </div>
  )
}

export default NavBar
