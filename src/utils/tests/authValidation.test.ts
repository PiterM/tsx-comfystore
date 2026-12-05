import { describe, expect, it } from 'vitest'
import { emailError, passwordError, usernameError } from '../authValidation'

describe('field validation', () => {
  it.each([
    ['', 'Username is required'],
    ['ab', 'Username must have at least 3 characters'],
    ['abc', undefined],
  ])('checks the username %j', (value, error) => {
    expect(usernameError(value)).toBe(error)
  })

  it.each([
    ['', 'Email is required'],
    ['jane', 'Enter a valid email'],
    ['jane@example', 'Enter a valid email'],
    ['ja ne@example.com', 'Enter a valid email'],
    ['jane@example.com', undefined],
  ])('checks the email %j', (value, error) => {
    expect(emailError(value)).toBe(error)
  })

  it.each([
    ['', 'Password is required'],
    ['12345', 'Password must have at least 6 characters'],
    ['123456', undefined],
    ['      ', undefined],
  ])('checks the password %j', (value, error) => {
    expect(passwordError(value)).toBe(error)
  })
})
