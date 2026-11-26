import { useEffect, useRef } from 'react'
import type { FormEvent } from 'react'

// Przycisk wyłączony na czas wysyłania traci fokus. Jeśli zostajemy na stronie (np. po błędzie),
// fokus do niego wraca. Zwraca obsługę "onSubmit" formularza.
export const useKeepSubmitterFocus = (isSubmitting: boolean) => {
  const submitter = useRef<HTMLElement | null>(null)
  const wasSubmitting = useRef(false)

  useEffect(() => {
    if (isSubmitting) {
      wasSubmitting.current = true
      return
    }
    // Bez tego spóźniony efekt pierwszego rysowania mógłby ruszyć przed wysłaniem
    if (!wasSubmitting.current) return
    wasSubmitting.current = false
    if (document.activeElement === document.body) submitter.current?.focus()
  }, [isSubmitting])

  return (event: FormEvent) => {
    submitter.current = (event.nativeEvent as SubmitEvent).submitter
  }
}
