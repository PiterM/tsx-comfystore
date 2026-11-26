import { useEffect, useRef } from 'react'

// "result" to wynik akcji; nowy obiekt po nieudanej walidacji przenosi fokus na błędne pole
export const useFocusFirstError = (result: unknown) => {
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [result])

  return form
}
