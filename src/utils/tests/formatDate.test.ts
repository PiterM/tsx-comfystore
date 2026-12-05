import { describe, expect, it } from 'vitest'
import { formatDate, formatDateParts } from '../formatDate'

// Daty budowane z czasu lokalnego, żeby test nie zależał od strefy czasowej
const localIso = (...parts: [number, number, number, number, number]) =>
  new Date(...parts).toISOString()

describe('formatDate', () => {
  it('formats an evening date with an ordinal day', () => {
    expect(formatDate(localIso(2026, 10, 22, 22, 49))).toBe('10:49 pm - Nov 22nd, 2026')
  })

  it('pads the hour and uses 12 for midnight', () => {
    expect(formatDate(localIso(2026, 9, 1, 5, 4))).toBe('05:04 am - Oct 1st, 2026')
    expect(formatDate(localIso(2026, 10, 23, 0, 49))).toBe('12:49 am - Nov 23rd, 2026')
  })

  it.each(['', 'not a date'])('returns an empty string for %j', (value) => {
    expect(formatDate(value)).toBe('')
  })
})

describe('formatDateParts', () => {
  it('gives the time and the day separately', () => {
    expect(formatDateParts(localIso(2026, 10, 22, 22, 49))).toEqual({
      time: '10:49 pm',
      day: 'Nov 22nd, 2026',
    })
  })

  it.each(['', 'not a date'])('returns null for %j', (value) => {
    expect(formatDateParts(value)).toBeNull()
  })
})
