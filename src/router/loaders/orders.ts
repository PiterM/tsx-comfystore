import { redirect } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { ordersQuery } from '../../queries/orders'
import { selectUser } from '../../store/userSlice'
import { parsePositiveInt } from '../../utils/parsePositiveInt'
import { appContext } from '../context'

// Odrzuconego tokenu nie obsługuje: błąd trafia do "requireAuth"
export const ordersLoader = async ({ context, request }: LoaderFunctionArgs) => {
  const { store, queryClient } = context.get(appContext)
  // "requireAuth" wpuszcza tu tylko zalogowanych; warunek jest dla TypeScriptu
  const user = selectUser(store.getState())
  if (!user) throw redirect('/login')

  const load = (page: number) => queryClient.query(ordersQuery(user.id, page))
  // Bez numeru lub z błędnym numerem to pierwsza strona
  const page = parsePositiveInt(new URL(request.url).searchParams.get('page')) ?? 1
  const orders = await load(page)

  // Dopiero odpowiedź mówi, ile jest stron. Bez zamówień nie ma czego poprawiać.
  const { pageCount } = orders.meta.pagination
  return pageCount > 0 && page > pageCount ? load(1) : orders
}
