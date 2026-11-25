import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { User } from '../api/types'

export type Theme = 'light' | 'dark'
export type ProductsLayout = 'grid' | 'list'

export type UserState = {
  user: User | null
  token: string | null
  theme: Theme
  productsLayout: ProductsLayout
}

export type Preferences = Pick<UserState, 'theme' | 'productsLayout'>

export type Session = {
  user: User
  token: string
}

const initialState: UserState = {
  user: null,
  token: null,
  theme: 'light',
  productsLayout: 'grid',
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginSucceeded: {
      reducer: (state, { payload }: PayloadAction<Session>) => {
        state.user = payload.user
        state.token = payload.token
      },
      // API zwraca więcej pól użytkownika, a przechowujemy tylko te z typu User
      prepare: ({ user: { id, username, email }, token }: Session) => ({
        payload: { user: { id, username, email }, token },
      }),
    },
    loggedOut: (state) => {
      state.user = null
      state.token = null
    },
    themeToggled: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
    },
    layoutChanged: (state, { payload }: PayloadAction<ProductsLayout>) => {
      state.productsLayout = payload
    },
    preferencesLoaded: (state, { payload }: PayloadAction<Preferences>) => {
      state.theme = payload.theme
      state.productsLayout = payload.productsLayout
    },
  },
  selectors: {
    selectUser: (state) => state.user,
    selectToken: (state) => state.token,
    selectTheme: (state) => state.theme,
    selectProductsLayout: (state) => state.productsLayout,
  },
})

export const { loginSucceeded, loggedOut, themeToggled, layoutChanged, preferencesLoaded } =
  userSlice.actions
export const { selectUser, selectToken, selectTheme, selectProductsLayout } = userSlice.selectors
