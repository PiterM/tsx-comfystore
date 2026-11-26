import { redirect } from 'react-router'
import type { DataStrategyResult, MiddlewareFunction } from 'react-router'
import { toast } from 'react-toastify'
import { ApiError } from '../../api/client'
import { selectToken } from '../../store/userSlice'
import { whenToastsReady } from '../../utils/toastsReady'
import { appContext } from '../context'
import { endSession } from '../endSession'

const toLogin = (request: Request) => {
  const { pathname, search } = new URL(request.url)
  return redirect(`/login?redirectTo=${encodeURIComponent(`${pathname}${search}`)}`)
}

// 403 na zamówieniach oznacza to samo co 401: token nie daje już dostępu
const isRejectedToken = ({ type, result }: DataStrategyResult) =>
  type === 'error' && result instanceof ApiError && (result.status === 401 || result.status === 403)

// Pilnuje tras dla zalogowanych. Loadery i akcje tych tras nie obsługują 401 i 403 same:
// rzucony błąd trafia tutaj.
export const requireAuth: MiddlewareFunction = async ({ context, request }, next) => {
  const dependencies = context.get(appContext)

  if (!selectToken(dependencies.store.getState())) {
    // Stałe "toastId": ponowne wejście na trasę nie mnoży powiadomień
    whenToastsReady(() => toast.info('Please log in to continue', { toastId: 'login-required' }))
    throw toLogin(request)
  }

  // next() nie rzuca błędów loaderów i akcji, tylko zwraca je w wynikach
  const results = (await next()) as Record<string, DataStrategyResult>
  if (Object.values(results).some(isRejectedToken)) {
    endSession(dependencies)
    whenToastsReady(() => toast.error('Session expired', { toastId: 'session-expired' }))
    throw toLogin(request)
  }
  return results
}

// Logowanie i rejestracja nie mają sensu dla zalogowanego
export const guestOnly: MiddlewareFunction = ({ context }) => {
  if (selectToken(context.get(appContext).store.getState())) throw redirect('/')
}
