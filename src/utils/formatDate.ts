import dayjs from 'dayjs'
import advancedFormat from 'dayjs/plugin/advancedFormat'

// Wtyczka dodaje token "Do" (1st, 2nd, ...)
dayjs.extend(advancedFormat)

export const formatDate = (value: string): string => {
  const date = dayjs(value)
  return date.isValid() ? date.format('hh:mm a - MMM Do, YYYY') : ''
}
