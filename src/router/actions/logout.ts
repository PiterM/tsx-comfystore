import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { ordersKeys } from '../../queries/orders'
import { loggedOut, selectUser } from '../../store/userSlice'
import { appContext } from '../context'

export const logoutAction = ({ context }: ActionFunctionArgs) => {
  const { store, queryClient } = context.get(appContext)

  // Bez sesji nie ma czego kończyć ani zgłaszać, np. po dwóch kliknięciach
  if (selectUser(store.getState())) {
    // Koszyk i ustawienia przełącza nasłuch persystencji
    store.dispatch(loggedOut())
    // Zamówienia są prywatne, więc nie mogą zostać w pamięci dla następnej osoby
    queryClient.removeQueries({ queryKey: ordersKeys.all })
    toast.success('You are now logged out')
  }
  return redirect('/')
}
