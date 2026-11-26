import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { register } from '../../api/auth'
import { emailError, passwordError, usernameError } from '../../utils/authValidation'
import { collectErrors, readText } from '../../utils/forms'
import { appContext } from '../context'
import { createSingleFlight } from './createSingleFlight'
import { reportAuthError } from './reportAuthError'

const registerOnce = createSingleFlight<boolean>()

export const registerAction = async ({ context, request }: ActionFunctionArgs) => {
  const form = await request.formData()
  const username = readText(form, 'username').trim()
  const email = readText(form, 'email').trim()
  const password = readText(form, 'password')
  const errors = collectErrors({
    username: usernameError(username),
    email: emailError(email),
    password: passwordError(password),
  })
  if (errors) return { errors }

  const isCreated = await registerOnce(context.get(appContext).store, async () => {
    // Odpowiedź zawiera token, ale zgodnie z makietą użytkownik loguje się sam
    const account = await register({ username, email, password }).catch(reportAuthError)
    if (account) toast.success('Account created. You can log in now')
    return Boolean(account)
  })
  return isCreated ? redirect('/login') : null
}
