import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import type { CartItem, User } from '../api/types'
import { MAX_AMOUNT_PER_LINE } from '../config'
import { parseCents } from '../utils/formatPrice'
import { isRecord } from '../utils/isRecord'
import {
  amountChanged,
  cartCleared,
  cartLoaded,
  cartSlice,
  itemAdded,
  itemRemoved,
} from './cartSlice'
import type { NewCartItem } from './cartSlice'
import { setupStore } from './store'
import type { AppDispatch, RootState } from './store'
import {
  layoutChanged,
  loggedOut,
  loginSucceeded,
  preferencesLoaded,
  themeToggled,
} from './userSlice'
import type { Preferences, Session } from './userSlice'

const SESSION_KEY = 'comfystore:session'
const PREFERENCES_KEY = 'comfystore:preferences'
const CARTS_KEY = 'comfystore:carts'

const ANONYMOUS = 'anonymous'

const ownerOf = (user: User | null) => (user ? String(user.id) : ANONYMOUS)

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

const loadSession = (): Session | null => {
  const value = readJson(SESSION_KEY)
  if (!isRecord(value) || !isRecord(value.user)) return null

  const { token } = value
  const { id, username, email } = value.user
  if (typeof token !== 'string' || !token) return null
  if (typeof id !== 'number' || !Number.isSafeInteger(id)) return null
  if (typeof username !== 'string' || typeof email !== 'string') return null

  return { user: { id, username, email }, token }
}

const saveSession = (session: Session | null) => {
  if (session) return writeJson(SESSION_KEY, session)

  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // Jak przy zapisie: brak dostępu nie może przerwać wylogowania
  }
}

const loadPreferences = (owner: string): Preferences | null => {
  const value = readByOwner(PREFERENCES_KEY)[owner]
  if (!isRecord(value)) return null

  const { theme, productsLayout } = value
  if (theme !== 'light' && theme !== 'dark') return null
  if (productsLayout !== 'grid' && productsLayout !== 'list') return null

  return { theme, productsLayout }
}

const savePreferences = (owner: string, { theme, productsLayout }: Preferences) =>
  writeForOwner(PREFERENCES_KEY, owner, { theme, productsLayout })

const defaultPreferences = (): Preferences => ({
  // jsdom i bardzo stare przeglądarki nie mają matchMedia
  theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  productsLayout: 'grid',
})

// Zwraca tylko znane pola; zakres ilości sprawdza potem reducer koszyka
const parseLine = (value: unknown): NewCartItem | null => {
  if (!isRecord(value)) return null

  const { productID, title, company, image, price, productColor, amount } = value
  if (typeof productID !== 'number' || !Number.isSafeInteger(productID) || productID < 1) {
    return null
  }
  if (typeof title !== 'string' || typeof company !== 'string' || typeof image !== 'string') {
    return null
  }
  if (typeof price !== 'string' || parseCents(price) === null) return null
  if (typeof productColor !== 'string' || !productColor) return null
  if (typeof amount !== 'number') return null

  return { productID, title, company, image, price, productColor, amount }
}

// Reducer koszyka daje te same reguły co przy dodawaniu: cartID, scalanie i limit ilości
const addLines = (items: CartItem[], added: readonly NewCartItem[]): CartItem[] =>
  added.reduce((cart, item) => cartSlice.reducer(cart, itemAdded(item)), { items }).items

const loadCart = (owner: string): CartItem[] => {
  const value = readByOwner(CARTS_KEY)[owner]
  if (!Array.isArray(value)) return []

  return addLines(
    [],
    value.map(parseLine).filter((line) => line !== null)
  )
}

const saveCart = (owner: string, items: CartItem[]) => writeForOwner(CARTS_KEY, owner, items)

// Czy dołożenie koszyka anonimowego do koszyka użytkownika obetnie którąś ilość
export const isCartMergeCapped = (user: User, added: readonly CartItem[]) => {
  const stored = loadCart(ownerOf(user))
  return added.some((item) => {
    const amount = stored.find((line) => line.cartID === item.cartID)?.amount ?? 0
    return amount + item.amount > MAX_AMOUNT_PER_LINE
  })
}

const loadState = (): RootState => {
  const session = loadSession()
  const owner = ownerOf(session?.user ?? null)

  return {
    user: {
      user: session?.user ?? null,
      token: session?.token ?? null,
      ...(loadPreferences(owner) ?? defaultPreferences()),
    },
    cart: { items: loadCart(owner) },
  }
}

// Jedyne miejsce zapisu. Akcje wczytujące (cartLoaded, preferencesLoaded) niczego nie zapisują.
const createPersistenceListener = () => {
  const listener = createListenerMiddleware()
  const startListening = listener.startListening.withTypes<RootState, AppDispatch>()

  startListening({
    matcher: isAnyOf(itemAdded, amountChanged, itemRemoved, cartCleared),
    effect: (_action, api) => {
      const { user, cart } = api.getState()
      saveCart(ownerOf(user.user), cart.items)
    },
  })

  startListening({
    matcher: isAnyOf(themeToggled, layoutChanged),
    effect: (_action, api) => {
      const { user } = api.getState()
      savePreferences(ownerOf(user.user), user)
    },
  })

  startListening({
    actionCreator: loginSucceeded,
    effect: ({ payload }, api) => {
      // Tuż po akcji koszyk w stanie należy jeszcze do poprzedniego właściciela
      const previous = api.getOriginalState()
      const owner = ownerOf(payload.user)
      saveSession(payload)
      if (owner === ownerOf(previous.user.user)) return

      // Przenosić wolno tylko koszyk anonimowy, nigdy koszyk innego użytkownika
      const wasAnonymous = previous.user.user === null
      const items = addLines(loadCart(owner), wasAnonymous ? previous.cart.items : [])
      // Najpierw koszyk użytkownika, potem czyszczenie anonimowego, żeby nic nie zginęło
      saveCart(owner, items)
      if (wasAnonymous) saveCart(ANONYMOUS, [])
      api.dispatch(cartLoaded(items))

      const preferences = loadPreferences(owner)
      if (preferences) api.dispatch(preferencesLoaded(preferences))
      else savePreferences(owner, api.getState().user)
    },
  })

  startListening({
    actionCreator: loggedOut,
    effect: (_action, api) => {
      saveSession(null)
      // Bez zalogowanego użytkownika nie ma z czego przełączać
      if (api.getOriginalState().user.user === null) return

      api.dispatch(cartLoaded(loadCart(ANONYMOUS)))
      api.dispatch(preferencesLoaded(loadPreferences(ANONYMOUS) ?? defaultPreferences()))
    },
  })

  return listener.middleware
}

// Store aplikacji: stan z localStorage i zapisywanie zmian
export const setupPersistentStore = () => setupStore(loadState(), [createPersistenceListener()])
