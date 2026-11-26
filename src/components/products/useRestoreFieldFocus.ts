import { useEffect, useRef } from 'react'

// Pola formularza powstają od nowa przy każdej nawigacji (nowy "locationKey") i gubią fokus.
// Po wysłaniu (np. klawiszem Enter) wraca on do pola, z którego formularz wysłano.
export const useRestoreFieldFocus = (locationKey: string) => {
  const fields = useRef<HTMLDivElement>(null)
  // Pole, z którego wysłano formularz, i adres, pod którym to było
  const submitted = useRef<{ name: string; key: string } | null>(null)

  useEffect(() => {
    const sent = submitted.current
    // Efekt poprzedniego rysowania może ruszyć dopiero po wysłaniu; czekamy na nowy adres
    if (!sent || sent.key === locationKey) return
    submitted.current = null
    // Jeśli użytkownik przeszedł już gdzie indziej, nie zabieramy mu fokusu
    if (document.activeElement !== document.body) return

    const field = fields.current?.querySelector<HTMLElement>(`[name="${sent.name}"]`)
    field?.focus()
    if (field instanceof HTMLInputElement && field.type === 'text') {
      field.setSelectionRange(field.value.length, field.value.length)
    }
  }, [locationKey])

  const rememberField = () => {
    const active = document.activeElement
    const name = fields.current?.contains(active) ? active?.getAttribute('name') : null
    submitted.current = name ? { name, key: locationKey } : null
  }

  // "fields" na element z polami, "rememberField" na wysłanie formularza
  return { fields, rememberField }
}
