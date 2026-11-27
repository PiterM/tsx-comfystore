// Odczyt i zapis localStorage razem ze sprawdzaniem danych. Kiedy zapisywać, ustala
// "persistence.ts".
// Te same reguły odczytu powiela skrypt motywu w "index.html".
import type { CartItem, User } from '../api/types'
import { parseCents } from '../utils/formatPrice'
import { isRecord } from '../utils/isRecord'
import { cartSlice, itemAdded } from './cartSlice'
import type { NewCartItem } from './cartSlice'
import type { Preferences, Session } from './userSlice'

const SESSION_KEY = 'comfystore:session'
const PREFERENCES_KEY = 'comfystore:preferences'
const CARTS_KEY = 'comfystore:carts'

export const ANONYMOUS = 'anonymous'

export const ownerOf = (user: User | null) => (user ? String(user.id) : ANONYMOUS)

// Dostęp do localStorage potrafi rzucić wyjątek (blokada, brak miejsca), a JSON może być
// uszkodzony. Aplikacja ma wtedy działać dalej na wartościach domyślnych.
const readJson = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Bez zapisu stan zostaje tylko w pamięci
  }
}

const readByOwner = (key: string) => {
  const value = readJson(key)
  return isRecord(value) ? value : {}
}

const writeForOwner = (key: string, owner: string, value: unknown) =>
  writeJson(key, { ...readByOwner(key), [owner]: value })

export const loadSession = (): Session | null => {
  const value = readJson(SESSION_KEY)
  if (!isRecord(value) || !isRecord(value.user)) return null

  const { token } = value
  const { id, username, email } = value.user
  if (typeof token !== 'string' || !token) return null
  if (typeof id !== 'number' || !Number.isSafeInteger(id)) return null
  if (typeof username !== 'string' || typeof email !== 'string') return null

  return { user: { id, username, email }, token }
}

export const saveSession = (session: Session | null) => {
  if (session) return writeJson(SESSION_KEY, session)

  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // Jak przy zapisie: brak dostępu nie może przerwać wylogowania
  }
}

export const loadPreferences = (owner: string): Preferences | null => {
  const value = readByOwner(PREFERENCES_KEY)[owner]
  if (!isRecord(value)) return null

  const { theme, productsLayout } = value
  if (theme !== 'light' && theme !== 'dark') return null
  if (productsLayout !== 'grid' && productsLayout !== 'list') return null

  return { theme, productsLayout }
}

export const savePreferences = (owner: string, { theme, productsLayout }: Preferences) =>
  writeForOwner(PREFERENCES_KEY, owner, { theme, productsLayout })

export const defaultPreferences = (): Preferences => ({
  // jsdom i bardzo stare przeglądarki nie mają matchMedia
  theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  productsLayout: 'grid',
})

// Zwraca tylko znane pola; zakres ilości sprawdza potem reducer koszyka
const parseLine = (value: unknown): NewCartItem | null => {
  if (!isRecord(value)) return null

  const { productID, title, company, image, price, productColor, colorId, amount } = value
  if (typeof productID !== 'number' || !Number.isSafeInteger(productID) || productID < 1) {
    return null
  }
  if (typeof title !== 'string' || typeof company !== 'string' || typeof image !== 'string') {
    return null
  }
  if (typeof price !== 'string' || parseCents(price) === null) return null
  if (typeof productColor !== 'string' || !productColor) return null
  if (typeof amount !== 'number') return null

  const line = { productID, title, company, image, price, productColor, amount }
  // Starsze pozycje nie mają numeru koloru; błędny też pomijamy, link otworzy kolor domyślny
  const isColorNumber = typeof colorId === 'number' && Number.isSafeInteger(colorId) && colorId > 0
  return isColorNumber ? { ...line, colorId } : line
}

// Reducer koszyka daje te same reguły co przy dodawaniu: cartID, scalanie i limit ilości
export const addLines = (items: CartItem[], added: readonly NewCartItem[]): CartItem[] =>
  added.reduce((cart, item) => cartSlice.reducer(cart, itemAdded(item)), { items }).items

export const loadCart = (owner: string): CartItem[] => {
  const value = readByOwner(CARTS_KEY)[owner]
  if (!Array.isArray(value)) return []

  return addLines(
    [],
    value.map(parseLine).filter((line) => line !== null)
  )
}

export const saveCart = (owner: string, items: CartItem[]) => writeForOwner(CARTS_KEY, owner, items)
