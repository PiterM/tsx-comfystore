import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { selectTheme, themeToggled } from '../../store/userSlice'
import MoonIcon from '../icons/MoonIcon'
import SunIcon from '../icons/SunIcon'

const ThemeToggle = () => {
  const dispatch = useAppDispatch()
  const isDark = useAppSelector(selectTheme) === 'dark'
  const Icon = isDark ? SunIcon : MoonIcon

  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => dispatch(themeToggled())}
      className="text-tertiary transition-colors hover:text-accent dark:text-primary dark:hover:text-secondary"
    >
      <Icon className="h-5 w-5" />
    </button>
  )
}

export default ThemeToggle
