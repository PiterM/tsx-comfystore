import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { register } from '../../api/auth'
import { emailError, passwordError, usernameError } from '../../utils/authValidation'
import { collectErrors, readText } from '../../utils/forms'
import { reportAuthError } from './reportAuthError'

export const registerAction = async ({ request }: ActionFunctionArgs) => {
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

  // Odpowiedź zawiera token, ale zgodnie z makietą użytkownik loguje się sam
  const account = await register({ username, email, password }).catch(reportAuthError)
  if (!account) return null

  toast.success('Account created. You can log in now')
  return redirect('/login')
}
