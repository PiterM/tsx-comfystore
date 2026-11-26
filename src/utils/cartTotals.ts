import type { CartItem } from '../api/types'
import { SHIPPING_FEE_CENTS, TAX_RATE_PERCENT } from '../config'
import { parseCents } from './formatPrice'
import { isValidAmount } from './isValidAmount'

export type CartTotals = {
  numItemsInCart: number
  subtotal: number
  shipping: number
  tax: number
  orderTotal: number
}

// Wartość jednej pozycji w centach; uszkodzona cena liczy się jako zero
export const calculateLineTotal = ({ price, amount }: Pick<CartItem, 'price' | 'amount'>) =>
  (parseCents(price) ?? 0) * amount

export const calculateCartTotals = (
  items: readonly Pick<CartItem, 'price' | 'amount'>[]
): CartTotals => {
  let numItemsInCart = 0
  let subtotal = 0

  for (const { price, amount } of items) {
    const cents = parseCents(price)
    // Uszkodzona pozycja nie może zepsuć sum całego koszyka
    if (cents === null || !isValidAmount(amount)) continue

    numItemsInCart += amount
    subtotal += cents * amount
  }

  const shipping = SHIPPING_FEE_CENTS
  const tax = Math.round((subtotal * TAX_RATE_PERCENT) / 100)

  return { numItemsInCart, subtotal, shipping, tax, orderTotal: subtotal + shipping + tax }
}
