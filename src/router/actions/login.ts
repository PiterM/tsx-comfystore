import { replace } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { login } from '../../api/auth'
import { MAX_AMOUNT_PER_LINE } from '../../config'
import { selectCartItems } from '../../store/cartSlice'
import { isCartMergeCapped } from '../../store/persistence'
import { loginSucceeded, selectUser } from '../../store/userSlice'
import { emailError, passwordError } from '../../utils/authValidation'
import { collectErrors, readText } from '../../utils/forms'
import { safeRedirect } from '../../utils/safeRedirect'
import { appContext } from '../context'
import { reportAuthError } from './reportAuthError'

export const loginAction = async ({ context, request }: ActionFunctionArgs) => {
  const form = await request.formData()
  const email = readText(form, 'email').trim()
  // Hasła nie przycinamy: spacje mogą być jego częścią
  const password = readText(form, 'password')
  const errors = collectErrors({ email: emailError(email), password: passwordError(password) })
  if (errors) return { errors }

  const session = await login({ identifier: email, password }).catch(reportAuthError)
  if (!session) return null

  const { store } = context.get(appContext)
  const state = store.getState()
  // Sprawdzamy przed zalogowaniem, bo logowanie od razu scala koszyki
  const isCapped = !selectUser(state) && isCartMergeCapped(session.user, selectCartItems(state))
  store.dispatch(loginSucceeded({ user: session.user, token: session.jwt }))
  toast.success(
    isCapped
      ? `Logged in. Some cart amounts were limited to ${MAX_AMOUNT_PER_LINE} per item`
      : 'You are now logged in'
  )

  // "replace": przycisk wstecz nie wraca do formularza logowania
  return replace(safeRedirect(new URL(request.url).searchParams.get('redirectTo')))
}
