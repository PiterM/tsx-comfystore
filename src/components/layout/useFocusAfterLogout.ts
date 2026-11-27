import { useEffect, useRef } from 'react'

// Po wylogowaniu przycisk Logout znika razem z fokusem, więc fokus przechodzi na link Login.
// Tylko po użyciu przycisku: sesja zakończona inaczej nie może zabierać fokusu.
export const useFocusAfterLogout = (isLoggedIn: boolean) => {
  const loginLink = useRef<HTMLAnchorElement>(null)
  const isLogoutUsed = useRef(false)

  useEffect(() => {
    if (isLoggedIn || !isLogoutUsed.current) return
    isLogoutUsed.current = false
    loginLink.current?.focus()
  }, [isLoggedIn])

  const rememberLogout = () => {
    isLogoutUsed.current = true
  }

  return { loginLink, rememberLogout }
}
