import { useEffect, useRef } from 'react'

// Usunięcie pozycji usuwa też przycisk z fokusem. Fokus przechodzi na "Remove" następnej pozycji
// (po ostatniej: poprzedniej), a w pustym koszyku na "Browse Products".
export const useFocusAfterRemoval = (count: number) => {
  const removal = useRef<{ index: number; count: number } | null>(null)

  useEffect(() => {
    const removed = removal.current
    // Czekamy, aż pozycji naprawdę ubędzie
    if (!removed || count >= removed.count) return
    removal.current = null
    if (document.activeElement !== document.body) return

    const buttons = document.querySelectorAll<HTMLElement>('main button[value="remove"]')
    const next = buttons[Math.min(removed.index, buttons.length - 1)]
    const target = next ?? document.querySelector<HTMLElement>('main a[href="/products"]')
    target?.focus()
  }, [count])

  // Wywoływane z pozycją usuwanego wiersza, zanim zniknie
  return (index: number) => {
    removal.current = { index, count }
  }
}
