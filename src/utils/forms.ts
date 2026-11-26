// Pole formularza jako tekst; brakujące pole lub plik to pusty tekst
export const readText = (form: FormData, name: string): string => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>

// Zostawia tylko pola z błędem; null oznacza, że wszystkie są poprawne
export const collectErrors = <Field extends string>(
  checks: Record<Field, string | undefined>
): FieldErrors<Field> | null => {
  const failed = Object.entries(checks).filter(([, message]) => message)
  return failed.length ? (Object.fromEntries(failed) as FieldErrors<Field>) : null
}
