// Łączy store z "storage.ts": stan początkowy, zapisywanie zmian i przełączanie właściciela
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import type { CartItem, User } from '../api/types'
import { MAX_AMOUNT_PER_LINE } from '../config'
import { amountChanged, cartCleared, cartLoaded, itemAdded, itemRemoved } from './cartSlice'
import {
  addLines,
  ANONYMOUS,
  defaultPreferences,
  loadCart,
  loadPreferences,
  loadSession,
  ownerOf,
  saveCart,
  savePreferences,
  saveSession,
} from './storage'
import { setupStore } from './store'
import type { AppDispatch, RootState } from './store'
import {
  layoutChanged,
  loggedOut,
  loginSucceeded,
  preferencesLoaded,
  themeToggled,
} from './userSlice'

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
