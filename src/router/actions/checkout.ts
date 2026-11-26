import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { ApiError } from '../../api/client'
import { isRejectedToken } from '../../api/isRejectedToken'
import { createOrder } from '../../api/orders'
import { ordersKeys } from '../../queries/orders'
import { cartCleared, selectCartItems, selectCartTotals } from '../../store/cartSlice'
import { selectUser } from '../../store/userSlice'
import { formatPrice } from '../../utils/formatPrice'
import { collectErrors, readText } from '../../utils/forms'
import { appContext } from '../context'
import { createSingleFlight } from './createSingleFlight'

const reportOrderError = (error: unknown) => {
  // Odrzucony token obsługuje "requireAuth"; inne błędy spoza API to usterki w kodzie
  if (!(error instanceof ApiError) || isRejectedToken(error)) throw error

  // Bez odpowiedzi zamówienie mogło jednak powstać, więc nie zachęcamy do ponowienia w ciemno
  toast.error(
    error.status === null
      ? 'No response from the server. Check your orders before trying again'
      : 'Could not place your order. Please try again'
  )
  return false
}

const placeOnce = createSingleFlight<boolean>()

export const checkoutAction = async ({ context, request }: ActionFunctionArgs) => {
  const form = await request.formData()
  const name = readText(form, 'name').trim()
  const address = readText(form, 'address').trim()
  const errors = collectErrors({
    name: name ? undefined : 'First name is required',
    address: address ? undefined : 'Address is required',
  })
  if (errors) return { errors }

  const { store, queryClient } = context.get(appContext)
  const state = store.getState()
  const user = selectUser(state)
  const cartItems = selectCartItems(state)
  // Koszyk mógł się opróżnić, np. w drugiej karcie przeglądarki
  if (!user || cartItems.length === 0) {
    toast.error('Your cart is empty')
    return null
  }

  // Wszystko, co ma się stać raz, jest w środku: wysłanie, czyszczenie koszyka i powiadomienie
  const isPlaced = await placeOnce(store, async () => {
    const { numItemsInCart, orderTotal } = selectCartTotals(state)
    const isSent = await createOrder({
      name,
      address,
      chargeTotal: orderTotal,
      orderTotal: formatPrice(orderTotal),
      cartItems,
      numItemsInCart,
    }).then(() => true, reportOrderError)
    if (!isSent) return false

    // Serwer bywa wolny; jeśli w tym czasie ktoś się wylogował, to już nie jest jego koszyk
    if (selectUser(store.getState())?.id === user.id) store.dispatch(cartCleared())
    await queryClient.invalidateQueries({ queryKey: ordersKeys.user(user.id) })
    toast.success('Order placed')
    return true
  })
  if (!isPlaced) return null

  return redirect('/orders')
}
