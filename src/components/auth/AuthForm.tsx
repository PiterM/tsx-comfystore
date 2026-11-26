import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Form, useNavigation } from 'react-router'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'

type AuthFormProps = {
  title: string
  // Pola formularza
  children: ReactNode
  // Wynik akcji; nowy obiekt po każdej nieudanej walidacji przenosi fokus na błędne pole
  result: unknown
  footer: { text: string; to: string; label: string }
}

// Wspólny układ logowania i rejestracji; przycisk wysyłający nazywa się jak strona
const AuthForm = ({ title, children, result, footer }: AuthFormProps) => {
  const form = useRef<HTMLFormElement>(null)
  const navigation = useNavigation()
  const isSubmitting = navigation.formData !== undefined

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [result])

  return (
    <>
      <h1 className="mb-6 text-center font-display text-3xl font-bold text-tertiary dark:text-primary">
        {title}
      </h1>
      {/* "noValidate": błędy pokazujemy pod polami, a nie w dymkach przeglądarki */}
      <Form method="post" noValidate ref={form}>
        {children}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {title}
        </Button>
      </Form>
      <p className="mt-4 text-center font-sans text-surface">
        {footer.text}{' '}
        <ButtonLink variant="link" to={footer.to}>
          {footer.label}
        </ButtonLink>
      </p>
    </>
  )
}

export default AuthForm
