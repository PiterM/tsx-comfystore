// Adres, który nie istnieje; służy tylko do rozpoznania, czy cel zostaje w aplikacji
const BASE = 'http://app.invalid'

// Cel przekierowania pochodzi z adresu strony, więc przyjmujemy wyłącznie ścieżki aplikacji
export const safeRedirect = (target: string | null): string => {
  if (!target?.startsWith('/') || !URL.canParse(target, BASE)) return '/'

  // Przeglądarka traktuje "\" jak "/" i pomija tabulatory, więc sprawdzamy wynik jej parsera
  const url = new URL(target, BASE)
  const path = `${url.pathname}${url.search}${url.hash}`
  // "//host" to adres innej strony, a może powstać np. z "/.//host"
  return url.origin === BASE && !path.startsWith('//') ? path : '/'
}
