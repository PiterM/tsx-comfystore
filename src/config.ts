// Adres API można nadpisać zmienną środowiskową. Vite typuje ją jako any, stąd sprawdzenie typu
const apiUrl: unknown = import.meta.env.VITE_API_URL
export const API_BASE_URL =
  typeof apiUrl === 'string' && apiUrl ? apiUrl : 'https://strapi-store-server.onrender.com/api'
// Serwer działa na darmowym hostingu, więc pierwsza odpowiedź bywa bardzo wolna
export const API_TIMEOUT_MS = 60_000

// Wszystkie kwoty są w centach, a stawka w procentach, żeby liczyć na liczbach całkowitych
export const TAX_RATE_PERCENT = 10
export const SHIPPING_FEE_CENTS = 0
export const MAX_PRICE_FILTER_CENTS = 100_000
export const PRICE_FILTER_STEP_CENTS = 100

export const MAX_AMOUNT_PER_LINE = 12
export const MAX_AMOUNT_ON_PRODUCT_PAGE = 10
