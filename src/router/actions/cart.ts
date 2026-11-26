import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { MAX_AMOUNT_PER_LINE } from '../../config'
import { amountChanged, itemRemoved, selectCartItems } from '../../store/cartSlice'
import { isValidAmount } from '../../utils/isValidAmount'
import { appContext } from '../context'

// Dwie operacje na jednej trasie rozróżnia pole "intent"
export const cartAction = async ({ context, request }: ActionFunctionArgs) => {
  const { store } = context.get(appContext)
  const form = await request.formData()
  const intent = form.get('intent')
  const cartID = form.get('cartID')
  const line = selectCartItems(store.getState()).find((item) => item.cartID === cartID)
  const amount = Number(form.get('amount'))

  if (intent === 'remove') {
    // Brak pozycji to np. drugie kliknięcie: nie ma czego usuwać ani zgłaszać
    if (!line) return null
    store.dispatch(itemRemoved(line.cartID))
    toast.success('Item removed from your cart')
  } else if (line && intent === 'update-amount' && isValidAmount(amount, MAX_AMOUNT_PER_LINE)) {
    store.dispatch(amountChanged({ cartID: line.cartID, amount }))
    // Strzałki na liście zmieniają ilość co naciśnięcie; "toastId" nie mnoży powiadomień
    toast.success('Amount updated', { toastId: `amount-${line.cartID}` })
  } else {
    toast.error('Could not update your cart')
  }
  return null
}
