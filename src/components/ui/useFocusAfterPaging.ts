import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { useLocation } from 'react-router'

// Po zmianie strony widok wraca na górę, a fokus zostałby na linku pod listą. Przenosimy go na
// element oznaczony "data-page-start" (musi mieć tabIndex={-1}).
export const useFocusAfterPaging = () => {
  const { key } = useLocation()
  // Adres, pod którym kliknięto link paginacji
  const clickedAt = useRef<string | null>(null)

  useEffect(() => {
    if (!clickedAt.current || clickedAt.current === key) return
    clickedAt.current = null
    document.querySelector<HTMLElement>('[data-page-start]')?.focus({ preventScroll: true })
  }, [key])

  return (event: MouseEvent) => {
    // Otwarcie w nowej karcie nie zmienia tej strony
    const isNewTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey
    if (!isNewTab) clickedAt.current = key
  }
}
