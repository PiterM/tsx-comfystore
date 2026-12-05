import { describe, expect, it } from 'vitest'
import { range } from '../range'

describe('range', () => {
  it('counts from 1 up to the length', () => {
    expect(range(3)).toEqual([1, 2, 3])
    expect(range(0)).toEqual([])
  })
})
