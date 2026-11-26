import dayjs from 'dayjs'
import advancedFormat from 'dayjs/plugin/advancedFormat'

// Wtyczka dodaje token "Do" (1st, 2nd, ...)
dayjs.extend(advancedFormat)

// Godzina i dzień osobno, bo tabela zamówień łamie datę tylko między nimi; null dla złej daty
export const formatDateParts = (value: string) => {
  const date = dayjs(value)
  if (!date.isValid()) return null
  return { time: date.format('hh:mm a'), day: date.format('MMM Do, YYYY') }
}

export const formatDate = (value: string): string => {
  const parts = formatDateParts(value)
  return parts ? `${parts.time} - ${parts.day}` : ''
}
