import type { ReactNode } from 'react'
import { Form, useNavigation } from 'react-router'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'
import { useFocusFirstError } from '../ui/useFocusFirstError'
import { useKeepSubmitterFocus } from '../ui/useKeepSubmitterFocus'
import { useDocumentTitle } from '../ui/useDocumentTitle'

type AuthFormProps = {
  title: string
  // Pola formularza
  children: ReactNode
  // Wynik akcji; nowy obiekt po każdej nieudanej walidacji przenosi fokus na błędne pole
  result: unknown
  footer: { text: string; to: string; label: string }
  // Drugi przycisk wysyłający: logowanie na konto gościa
  withGuest?: boolean
}

// Wspólny układ logowania i rejestracji; przycisk wysyłający nazywa się jak strona
const AuthForm = ({ title, children, result, footer, withGuest = false }: AuthFormProps) => {
  useDocumentTitle(title)
  const form = useFocusFirstError(result)
  const navigation = useNavigation()
  const isSubmitting = navigation.formData !== undefined
  const rememberSubmitter = useKeepSubmitterFocus(isSubmitting)

  return (
    <>
      <h1 className="mb-6 text-center font-display text-3xl font-bold text-tertiary dark:text-primary">
        {title}
      </h1>
      {/* "noValidate": błędy pokazujemy pod polami, a nie w dymkach przeglądarki */}
      <Form method="post" noValidate ref={form} onSubmit={rememberSubmitter}>
        {children}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {title}
        </Button>
        {/* Po przycisku strony, żeby Enter wysyłał zwykłe logowanie */}
        {withGuest && (
          <Button
            type="submit"
            name="intent"
            value="guest"
            variant="outline"
            className="mt-3 w-full"
            disabled={isSubmitting}
          >
            Guest User
          </Button>
        )}
      </Form>
      <p className="mt-4 text-center font-sans text-surface">
        {footer.text}{' '}
        <ButtonLink variant="link" to={footer.to}>
          {footer.label}
        </ButtonLink>
      </p>
      {/* Te strony nie mają nagłówka, więc to jedyna droga na stronę główną */}
      <p className="mt-2 text-center font-sans">
        <ButtonLink variant="link" to="/">
          Back home
        </ButtonLink>
      </p>
    </>
  )
}

export default AuthForm
