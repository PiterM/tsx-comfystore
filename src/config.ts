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

// Publiczne konto gościa dla przycisku "Guest User" (SPEC.md, Q2): konto testowe założone na
// potrzeby projektu. To jedyne hasło dozwolone w kodzie (AGENTS.md). Każdy, kto ma kod, może się
// na nie zalogować i zobaczyć jego zamówienia, więc nie należy tam wpisywać prawdziwych danych.
export const GUEST_ACCOUNT = {
  username: 'comfytest-c0468f4c',
  email: 'comfytest-c0468f4c@example.com',
  password: 't-PpA5B3Nz7tN1',
}
