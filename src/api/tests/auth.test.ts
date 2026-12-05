import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { API_BASE_URL } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { login, register } from '../auth'

let api: ReturnType<typeof installFakeAdapter>
const session = { jwt: 'fake-token', user: { id: 1, username: 'jane', email: 'jane@example.com' } }

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: session })
})

afterEach(() => api.restore())

describe('auth API', () => {
  it('registers a user', async () => {
    const input = { username: 'jane', email: 'jane@example.com', password: 'fake-password' }

    await expect(register(input)).resolves.toEqual(session)

    expect(api.lastRequest().method).toBe('post')
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/auth/local/register`)
    expect(JSON.parse(String(api.lastRequest().data))).toEqual(input)
  })

  it('logs a user in', async () => {
    const input = { identifier: 'jane@example.com', password: 'fake-password' }

    await expect(login(input)).resolves.toEqual(session)

    expect(api.lastRequest().method).toBe('post')
    expect(api.lastUrl()).toBe(`${API_BASE_URL}/auth/local`)
    expect(JSON.parse(String(api.lastRequest().data))).toEqual(input)
  })
})
