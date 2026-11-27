import { NavLink } from 'react-router'
import { TAG_ACTIVE, TAG_HOVER } from '../ui/tagMark'
import { useNavItems } from './useNavItems'

const LINK_CLASSES = 'block px-4 py-3 text-base font-sans'
const IDLE_CLASSES = `font-medium text-tertiary dark:text-primary/80 ${TAG_HOVER}`
const ACTIVE_CLASSES = `font-bold ${TAG_ACTIVE}`

type MobileMenuProps = {
  id: string
  // Dotknięcie linku zamyka menu od razu, nie czekając na loader następnej strony
  onNavigate: () => void
}

const MobileMenu = ({ id, onNavigate }: MobileMenuProps) => {
  const items = useNavItems()

  return (
    <nav
      id={id}
      aria-label="Mobile"
      className="space-y-1 border-t border-surface/20 px-4 py-3 lg:hidden dark:border-surface/10"
    >
      {items.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `${LINK_CLASSES} ${isActive ? ACTIVE_CLASSES : IDLE_CLASSES}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default MobileMenu
