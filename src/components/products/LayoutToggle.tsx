import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { layoutChanged, selectProductsLayout } from '../../store/userSlice'
import GridIcon from '../icons/GridIcon'
// Ikona widoku listy to w makietach te same trzy kreski co w menu
import MenuIcon from '../icons/MenuIcon'

const OPTIONS = [
  { layout: 'grid', label: 'Grid view', Icon: GridIcon },
  { layout: 'list', label: 'List view', Icon: MenuIcon },
] as const

const SELECTED = 'bg-accent dark:bg-secondary text-white dark:text-accent'
const OTHER = 'text-surface hover:text-tertiary dark:hover:text-primary'

const LayoutToggle = () => {
  const current = useAppSelector(selectProductsLayout)
  const dispatch = useAppDispatch()

  return (
    <div role="group" aria-label="Products layout" className="flex items-center gap-2">
      {OPTIONS.map(({ layout, label, Icon }) => (
        <button
          key={layout}
          type="button"
          aria-label={label}
          aria-pressed={layout === current}
          className={`rounded-lg p-2 transition-colors ${layout === current ? SELECTED : OTHER}`}
          onClick={() => dispatch(layoutChanged(layout))}
        >
          <Icon className="h-5 w-5" />
        </button>
      ))}
    </div>
  )
}

export default LayoutToggle
