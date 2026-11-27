import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { CartItem } from '../api/types'
import { MAX_AMOUNT_PER_LINE } from '../config'
import { calculateCartTotals } from '../utils/cartTotals'
import { isValidAmount } from '../utils/isValidAmount'

export type CartState = {
  items: CartItem[]
}

export type NewCartItem = Omit<CartItem, 'cartID'>

const initialState: CartState = { items: [] }

const capAmount = (amount: number) => Math.min(amount, MAX_AMOUNT_PER_LINE)

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    itemAdded: {
      reducer: (state, { payload }: PayloadAction<CartItem>) => {
        if (!isValidAmount(payload.amount)) return

        const line = state.items.find((item) => item.cartID === payload.cartID)
        if (!line) {
          state.items.push({ ...payload, amount: capAmount(payload.amount) })
          return
        }
        line.amount = capAmount(line.amount + payload.amount)
        // Nowszy numer koloru wygrywa; pozycja zapisana wcześniej dostaje go tutaj
        if (payload.colorId) line.colorId = payload.colorId
      },
      // cartID powstaje tutaj, żeby zawsze zawierał kolor
      prepare: (item: NewCartItem) => ({
        payload: { ...item, cartID: `${item.productID}${item.productColor}` },
      }),
    },
    amountChanged: (state, { payload }: PayloadAction<{ cartID: string; amount: number }>) => {
      const line = state.items.find((item) => item.cartID === payload.cartID)
      if (line && isValidAmount(payload.amount)) line.amount = capAmount(payload.amount)
    },
    itemRemoved: (state, { payload }: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.cartID !== payload)
    },
    cartCleared: (state) => {
      state.items = []
    },
    // Dane muszą być sprawdzone wcześniej, przy odczycie z localStorage
    cartLoaded: (state, { payload }: PayloadAction<CartItem[]>) => {
      state.items = payload
    },
  },
  selectors: {
    selectCartItems: (state) => state.items,
  },
})

export const { itemAdded, amountChanged, itemRemoved, cartCleared, cartLoaded } = cartSlice.actions
export const { selectCartItems } = cartSlice.selectors

// Sumy są wyliczane, nie przechowywane; memoizacja daje ten sam obiekt dla tych samych pozycji
export const selectCartTotals = createSelector([selectCartItems], calculateCartTotals)
