import { combineReducers, configureStore } from '@reduxjs/toolkit'
import type { Middleware } from '@reduxjs/toolkit'
import { cartSlice } from './cartSlice'
import { userSlice } from './userSlice'

// Klucze muszą odpowiadać nazwom slice'ów, bo na tym opierają się ich selektory
const rootReducer = combineReducers({
  user: userSlice.reducer,
  cart: cartSlice.reducer,
})

export type RootState = ReturnType<typeof rootReducer>

// Funkcja zamiast gotowej instancji, żeby aplikacja i każdy test miały własny store
export const setupStore = (preloadedState?: Partial<RootState>, middleware: Middleware[] = []) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(...middleware),
  })

export type AppStore = ReturnType<typeof setupStore>
export type AppDispatch = AppStore['dispatch']
