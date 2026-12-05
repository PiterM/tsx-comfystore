import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL, GUEST_ACCOUNT } from '../../../config'
import { itemAdded, selectCartItems } from '../../../store/cartSlice'
import { setupPersistentStore } from '../../../store/persistence'
import { selectToken, selectUser } from '../../../store/userSlice'
import { installFakeAdapter } from '../../../test-utils/fakeAdapter'
import { createTestQueryClient } from '../../../test-utils/renderWithProviders'
import { createGetContext } from '../../context'
import { loginAction } from '../login'
import { registerAction } from '../register'

let api: ReturnType<typeof installFakeAdapter>

const session = {
  jwt: 'fake-token',
  user: { id: 7, username: 'jane', email: 'jane@example.com', confirmed: true },
}

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: session })
  vi.spyOn(toast, 'success')
  vi.spyOn(toast, 'error')
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
  localStorage.clear()
})

const LOGIN = { email: 'jane@example.com', password: 'secret-1' }
const REGISTER = { username: 'jane', ...LOGIN }

const setup = () => {
  const store = setupPersistentStore()
  const context = createGetContext({ store, queryClient: createTestQueryClient() })()

  const send = (
    action: typeof loginAction | typeof registerAction,
    fields: Record<string, string>,
    path: string
  ) => {
    const body = new URLSearchParams(fields)
    const request = new Request(`http://localhost${path}`, { method: 'POST', body })
    const url = new URL(request.url)
    return action({ context, request, params: {}, url, pattern: url.pathname })
  }

  return {
    store,
    login: (fields: Record<string, string> = LOGIN, path = '/login') =>
      send(loginAction, fields, path),
    register: (fields: Record<string, string> = REGISTER) =>
      send(registerAction, fields, '/register'),
  }
}

const location = (result: unknown) => (result as Response).headers.get('Location')

const apiError = (status: number, message: string) => ({
  status,
  data: { data: null, error: { status, name: 'Error', message } },
})

const line = {
  productID: 1,
  title: 'Sofa',
  company: 'Artifex',
  image: 'https://example.com/sofa.jpg',
  price: '12999',
  productColor: '#ff0000',
  amount: 8,
}

describe('login action', () => {
  it('sends the email as identifier, stores the session and goes home', async () => {
    const { store, login } = setup()

    const result = await login({ email: '  jane@example.com ', password: ' secret ' })

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/auth/local`)
    expect(JSON.parse(api.lastRequest().data as string)).toEqual({
      identifier: 'jane@example.com',
      password: ' secret ',
    })
    expect(selectUser(store.getState())).toEqual({
      id: 7,
      username: 'jane',
      email: 'jane@example.com',
    })
    expect(selectToken(store.getState())).toBe('fake-token')
    expect(location(result)).toBe('/')
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('You are now logged in')
    expect(JSON.stringify(localStorage)).not.toContain('secret')
  })

  it.each([
    ['/login?redirectTo=%2Fcheckout', '/checkout'],
    ['/login?redirectTo=%2F%2Fevil.example', '/'],
    ['/login?redirectTo=https%3A%2F%2Fevil.example', '/'],
  ])('from %s goes to %s', async (path, target) => {
    const result = await setup().login(LOGIN, path)

    expect(location(result)).toBe(target)
  })

  it('returns field errors without asking the API', async () => {
    const { login } = setup()

    await expect(login({ email: 'jane', password: '123' })).resolves.toEqual({
      errors: {
        email: 'Enter a valid email',
        password: 'Password must have at least 6 characters',
      },
    })
    await expect(login({})).resolves.toEqual({
      errors: { email: 'Email is required', password: 'Password is required' },
    })
    expect(api.requests).toHaveLength(0)
  })

  it.each([
    [apiError(400, 'Invalid identifier or password'), 'Invalid identifier or password'],
    [apiError(500, 'Internal details'), 'Something went wrong. Please try again'],
    ['network-error' as const, 'Cannot reach the server'],
  ])('shows an error toast and stays logged out', async (reply, message) => {
    api.replyWith(reply)
    const { store, login } = setup()

    await expect(login()).resolves.toBeNull()

    expect(toast.error).toHaveBeenCalledExactlyOnceWith(message)
    expect(selectToken(store.getState())).toBeNull()
  })

  it.each([
    [4, 12, 'You are now logged in'],
    [5, 12, 'Logged in. Some cart amounts were limited to 12 per item'],
  ])(
    'tells when merging the carts cut an amount (%i already stored)',
    async (stored, merged, message) => {
      localStorage.setItem('comfystore:carts', JSON.stringify({ 7: [{ ...line, amount: stored }] }))
      const { store, login } = setup()
      store.dispatch(itemAdded(line))

      await login()

      expect(selectCartItems(store.getState())).toMatchObject([{ amount: merged }])
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(message)
    }
  )

  // Trzy szybkie Entery wysyłały trzy logowania i trzy powiadomienia
  it('logs in once for submissions made while the first is running', async () => {
    const { login, store } = setup()

    const results = await Promise.all([login(), login()])

    expect(api.requests).toHaveLength(1)
    expect(results.map(location)).toEqual(['/', '/'])
    expect(toast.success).toHaveBeenCalledOnce()
    expect(selectToken(store.getState())).toBe('fake-token')
  })

  it('reports a rejection once and lets the next submission through', async () => {
    api.replyWith(apiError(400, 'Invalid identifier or password'))
    const { login } = setup()

    await Promise.all([login(), login()])

    expect(api.requests).toHaveLength(1)
    expect(toast.error).toHaveBeenCalledOnce()

    api.replyWith({ status: 200, data: session })
    expect(location(await login())).toBe('/')
    expect(api.requests).toHaveLength(2)
  })
})

describe('guest login', () => {
  it('logs in with the guest account without checking the fields', async () => {
    const { store, login } = setup()

    const result = await login({ intent: 'guest', email: '', password: '' })

    expect(JSON.parse(api.lastRequest().data as string)).toEqual({
      identifier: GUEST_ACCOUNT.email,
      password: GUEST_ACCOUNT.password,
    })
    expect(selectToken(store.getState())).toBe('fake-token')
    expect(location(result)).toBe('/')
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('You are now logged in')
  })

  it.each([
    [apiError(400, 'Invalid identifier or password'), 'Guest login is not available right now'],
    [apiError(500, 'Internal details'), 'Something went wrong. Please try again'],
    ['network-error' as const, 'Cannot reach the server'],
  ])('explains a failure without blaming the user', async (reply, message) => {
    api.replyWith(reply)

    await expect(setup().login({ intent: 'guest' })).resolves.toBeNull()

    expect(toast.error).toHaveBeenCalledExactlyOnceWith(message)
  })
})

describe('register action', () => {
  it('creates the account and goes to the login page without logging in', async () => {
    const { store, register } = setup()

    const result = await register({ ...REGISTER, username: ' jane ' })

    expect(api.lastUrl()).toBe(`${API_BASE_URL}/auth/local/register`)
    expect(JSON.parse(api.lastRequest().data as string)).toEqual(REGISTER)
    expect(location(result)).toBe('/login')
    expect(toast.success).toHaveBeenCalledExactlyOnceWith('Account created. You can log in now')
    expect(selectUser(store.getState())).toBeNull()
  })

  it('returns field errors without asking the API', async () => {
    await expect(setup().register({ username: 'ab' })).resolves.toEqual({
      errors: {
        username: 'Username must have at least 3 characters',
        email: 'Email is required',
        password: 'Password is required',
      },
    })
    expect(api.requests).toHaveLength(0)
  })

  it('registers once for submissions made while the first is running', async () => {
    const { register } = setup()

    const results = await Promise.all([register(), register()])

    expect(api.requests).toHaveLength(1)
    expect(results.map(location)).toEqual(['/login', '/login'])
    expect(toast.success).toHaveBeenCalledOnce()
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('shows the message of a rejected registration', async () => {
    api.replyWith(apiError(400, 'Email or Username are already taken'))

    await expect(setup().register()).resolves.toBeNull()

    expect(toast.error).toHaveBeenCalledExactlyOnceWith('Email or Username are already taken')
  })
})
