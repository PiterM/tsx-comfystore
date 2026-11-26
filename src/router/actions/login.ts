import { replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { login } from '../../api/auth'
import { GUEST_ACCOUNT, MAX_AMOUNT_PER_LINE } from '../../config'
import { selectCartItems } from '../../store/cartSlice'
import { isCartMergeCapped } from '../../store/persistence'
import { loginSucceeded, selectUser } from '../../store/userSlice'
import { emailError, passwordError } from '../../utils/authValidation'
import { collectErrors, readText } from '../../utils/forms'
import { safeRedirect } from '../../utils/safeRedirect'
import { appContext } from '../context'
import { createSingleFlight } from './createSingleFlight'
import { reportAuthError } from './reportAuthError'

const loginOnce = createSingleFlight<boolean>()

export const loginAction = async ({ context, request }: ActionFunctionArgs) => {
  const form = await request.formData()
  // Przycisk "Guest User" loguje na stałe konto, więc pola formularza nie mają znaczenia
  const isGuest = form.get('intent') === 'guest'
  const email = isGuest ? GUEST_ACCOUNT.email : readText(form, 'email').trim()
  // Hasła nie przycinamy: spacje mogą być jego częścią
  const password = isGuest ? GUEST_ACCOUNT.password : readText(form, 'password')
  const errors = collectErrors({ email: emailError(email), password: passwordError(password) })
  if (errors) return { errors }

  const { store } = context.get(appContext)
  // Wszystko, co ma się stać raz, jest w środku: wysłanie, zalogowanie i powiadomienie
  const isLoggedIn = await loginOnce(store, async () => {
    const session = await login({ identifier: email, password }).catch((error: unknown) =>
      // Gość niczego nie wpisał, więc komunikat o złym haśle nic by mu nie powiedział
      reportAuthError(error, isGuest ? 'Guest login is not available right now' : undefined)
    )
    if (!session) return false

    const state = store.getState()
    // Sprawdzamy przed zalogowaniem, bo logowanie od razu scala koszyki
    const isCapped = !selectUser(state) && isCartMergeCapped(session.user, selectCartItems(state))
    store.dispatch(loginSucceeded({ user: session.user, token: session.jwt }))
    toast.success(
      isCapped
        ? `Logged in. Some cart amounts were limited to ${MAX_AMOUNT_PER_LINE} per item`
        : 'You are now logged in'
    )
    return true
  })
  if (!isLoggedIn) return null

  // "replace": przycisk wstecz nie wraca do formularza logowania
  return replace(safeRedirect(new URL(request.url).searchParams.get('redirectTo')))
}
