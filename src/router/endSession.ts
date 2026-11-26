import { ordersKeys } from '../queries/orders'
import { loggedOut } from '../store/userSlice'
import type { AppDependencies } from './context'

// Wspólne dla wylogowania i wygasłej sesji
export const endSession = ({ store, queryClient }: AppDependencies) => {
  // Koszyk i ustawienia przełącza nasłuch persystencji
  store.dispatch(loggedOut())
  // Zamówienia są prywatne, więc nie mogą zostać w pamięci dla następnej osoby
  queryClient.removeQueries({ queryKey: ordersKeys.all })
}
