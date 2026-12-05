import { describe, expect, it } from 'vitest'
import { safeRedirect } from '../safeRedirect'

describe('safeRedirect', () => {
  it.each([
    '/',
    '/checkout',
    '/orders?page=2',
    '/products/3#details',
    '/products?search=a%20b&company=all',
  ])('keeps the in-app path %s', (path) => {
    expect(safeRedirect(path)).toBe(path)
  })

  it.each([
    null,
    '',
    'checkout',
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '\\\\evil.example',
    '/\t/evil.example',
    '/.//evil.example',
    '/..//evil.example',
    'javascript:alert(1)',
    ' /checkout',
  ])('goes home instead of %j', (path) => {
    expect(safeRedirect(path)).toBe('/')
  })
})
