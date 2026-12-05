import { describe, expect, it } from 'vitest'
import { parsePositiveInt } from '../parsePositiveInt'

describe('parsePositiveInt', () => {
  it.each([
    ['1', 1],
    ['42', 42],
    ['007', 7],
  ])('reads %j', (value, number) => {
    expect(parsePositiveInt(value)).toBe(number)
  })

  it.each([undefined, null, '', '0', '-1', '+1', '1.5', '1e3', ' 1', 'abc', '9'.repeat(20)])(
    'returns null for %j',
    (value) => {
      expect(parsePositiveInt(value)).toBeNull()
    }
  )
})
