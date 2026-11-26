import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

// "?." bo nie każde środowisko (np. jsdom w testach) ma matchMedia
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia?.(QUERY)
  media?.addEventListener('change', onChange)
  return () => media?.removeEventListener('change', onChange)
}

const getSnapshot = () => window.matchMedia?.(QUERY).matches ?? false

export const useReducedMotion = () => useSyncExternalStore(subscribe, getSnapshot)
