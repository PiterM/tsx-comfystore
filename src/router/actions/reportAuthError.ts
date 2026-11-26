import { toast } from 'react-toastify'
import { ApiError } from '../../api/client'

// "rejected" zastępuje komunikat serwera przy odrzuconym żądaniu (400)
export const reportAuthError = (error: unknown, rejected?: string) => {
  // Inne błędy to usterki w kodzie; trafiają do widoku błędu
  if (!(error instanceof ApiError)) throw error

  // Komunikat serwera pokazujemy tylko dla 400 (np. złe hasło) i braku połączenia
  const isUserFacing = error.status === 400 || error.status === null
  const message = error.status === 400 && rejected ? rejected : error.message
  toast.error(isUserFacing ? message : 'Something went wrong. Please try again')
  return null
}
