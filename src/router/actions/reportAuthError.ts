import { toast } from 'react-toastify'
import { ApiError } from '../../api/client'

export const reportAuthError = (error: unknown) => {
  // Inne błędy to usterki w kodzie; trafiają do widoku błędu
  if (!(error instanceof ApiError)) throw error

  // Komunikat serwera pokazujemy tylko dla 400 (np. złe hasło) i braku połączenia
  const isUserFacing = error.status === 400 || error.status === null
  toast.error(isUserFacing ? error.message : 'Something went wrong. Please try again')
  return null
}
