import { Form, Link, useNavigation } from 'react-router'
import { useAppSelector } from '../../store/hooks'
import { selectUser } from '../../store/userSlice'
import { TAG_HOVER } from '../ui/tagMark'
import { useFocusAfterLogout } from './useFocusAfterLogout'

// Przycisk Logout i linki Login i Register wyglądają tak samo (SPEC.md 9.1)
const ACTION_CLASSES = `border border-secondary px-3 py-1 font-sans text-xs font-semibold text-secondary ${TAG_HOVER}`

const TopBar = () => {
  const user = useAppSelector(selectUser)
  // Tylko własne wysłanie: inne trwające nawigacje nie blokują wylogowania
  const isLoggingOut = useNavigation().formAction === '/logout'
  const { loginLink, rememberLogout } = useFocusAfterLogout(user !== null)

  return (
    <div className="bg-rack text-sm text-primary/80">
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-4 px-4 py-2 sm:px-6">
        {user ? (
          <>
            {/* truncate: długa nazwa użytkownika nie może rozepchnąć strony na telefonie */}
            <span className="min-w-0 truncate font-sans">Hello, {user.username}</span>
            <Form method="post" action="/logout" onSubmit={rememberLogout} className="flex">
              <button type="submit" className={ACTION_CLASSES} disabled={isLoggingOut}>
                Logout
              </button>
            </Form>
          </>
        ) : (
          <>
            <Link ref={loginLink} to="/login" className={ACTION_CLASSES}>
              Login
            </Link>
            <Link to="/register" className={ACTION_CLASSES}>
              Register
            </Link>
          </>
        )}
      </div>
    </div>
  )
}

export default TopBar
