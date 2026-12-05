import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApiError, apiClient } from '../../api/client'
import { GUEST_ACCOUNT } from '../../config'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { productsResponse } from '../../test-utils/fixtures/products'
import { renderApp, setupAppTests } from '../../test-utils/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

const session = { jwt: 'fake-token', user: { id: 7, username: 'jane', email: 'j@example.com' } }

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: session })
})

afterEach(() => {
  api.restore()
})

const renderAt = async (path: '/login' | '/register') => {
  const { router, store } = renderApp(path)
  await screen.findByRole('heading', { level: 1, name: path === '/login' ? 'Login' : 'Register' })
  return { router, store }
}

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label)
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } })
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })

const fill = () => {
  type('Email', 'j@example.com')
  type('Password', 'secret-1')
}

describe('Login page', () => {
  it('has the fields, the button and a link to register', async () => {
    await renderAt('/login')

    expect(field('Email')).toHaveAttribute('type', 'email')
    expect(field('Email')).toHaveAttribute('autocomplete', 'email')
    expect(field('Password')).toHaveAttribute('type', 'password')
    expect(field('Password')).toHaveAttribute('autocomplete', 'current-password')
    expect(button('Login')).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register')
    expect(button('Guest User')).toHaveAttribute('type', 'submit')
  })

  it('has a link to the home page under the form', async () => {
    await renderAt('/login')

    const home = screen.getByRole('link', { name: 'Back home' })
    expect(home).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Register' }).compareDocumentPosition(home)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })

  it('shows errors under the fields and focuses the first invalid one', async () => {
    await renderAt('/login')
    type('Email', 'j@example.com')

    fireEvent.click(button('Login'))

    await screen.findByText('Password is required')
    // Fokus przenosi efekt, który React uruchamia po narysowaniu błędu
    await waitFor(() => expect(field('Password')).toHaveFocus())
    expect(field('Password')).toHaveAccessibleDescription('Password is required')
    expect(field('Email')).toBeValid()
    expect(api.requests).toHaveLength(0)
  })

  it('logs in and shows the user in the header', async () => {
    api.replyWith({ status: 200, data: { ...session, ...productsResponse } })
    const { router } = await renderAt('/login')
    fill()

    fireEvent.click(button('Login'))

    expect(await screen.findByText('Hello, jane')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(await screen.findByText('You are now logged in')).toBeInTheDocument()
  })

  it('goes to the requested page after logging in', async () => {
    renderApp('/login?redirectTo=%2Fabout')
    await screen.findByRole('heading', { level: 1, name: 'Login' })
    fill()

    fireEvent.click(button('Login'))

    await screen.findByRole('heading', { level: 1, name: 'We love comfy' })
  })

  it('has the Login button first, so Enter does not log in as a guest', async () => {
    await renderAt('/login')
    const form = field('Email').closest('form') as HTMLFormElement

    expect(form.querySelector('button[type="submit"]')).toBe(button('Login'))
  })

  it('logs in as the guest with empty fields', async () => {
    api.replyWith({ status: 200, data: { ...session, ...productsResponse } })
    await renderAt('/login')

    fireEvent.click(button('Guest User'))

    expect(await screen.findByText('Hello, jane')).toBeInTheDocument()
    const sent = api.requests.find((request) => request.url === '/auth/local')
    expect(JSON.parse(sent?.data as string)).toMatchObject({ identifier: GUEST_ACCOUNT.email })
    expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
  })

  it('keeps the typed values and shows the API error', async () => {
    api.replyWith({ status: 400, data: { error: { message: 'Invalid identifier or password' } } })
    await renderAt('/login')
    fill()

    fireEvent.click(button('Login'))

    expect(await screen.findByText('Invalid identifier or password')).toBeInTheDocument()
    expect(field('Email').value).toBe('j@example.com')
    expect(field('Password').value).toBe('secret-1')
    expect(button('Login')).toBeEnabled()
  })

  // Przeglądarka zdejmuje fokus z przycisku wyłączonego na czas wysyłania
  it('gives the focus back to the button after a rejected login', async () => {
    let reject = () => {}
    apiClient.defaults.adapter = () =>
      new Promise((_resolve, fail) => {
        reject = () => fail(new ApiError('Invalid identifier or password', 400))
      })
    await renderAt('/login')
    fill()
    button('Login').focus()
    fireEvent.click(button('Login'))
    // jsdom nie zdejmie fokusu z już wyłączonego przycisku, więc robimy to od razu po kliknięciu
    button('Login').blur()
    expect(document.body).toHaveFocus()
    await waitFor(() => expect(button('Login')).toBeDisabled())

    await act(async () => reject())

    await waitFor(() => expect(button('Login')).toHaveFocus())
  })

  it('disables the button while the request is running', async () => {
    let release = () => {}
    const requests: unknown[] = []
    apiClient.defaults.adapter = (config) => {
      requests.push(config)
      return new Promise((resolve) => {
        release = () => resolve({ data: session, status: 200, statusText: '', headers: {}, config })
      })
    }
    await renderAt('/login')
    fill()

    fireEvent.click(button('Login'))

    await waitFor(() => expect(button('Login')).toBeDisabled())
    expect(button('Guest User')).toBeDisabled()
    fireEvent.click(button('Login'))
    expect(requests).toHaveLength(1)

    api.replyWith({ status: 200, data: productsResponse })
    await act(async () => release())
  })
})

describe('Register page', () => {
  const fillAll = () => {
    type('Username', 'jane')
    fill()
  }

  it('has the fields, the button and a link to the login', async () => {
    await renderAt('/register')

    expect(field('Username')).toHaveAttribute('autocomplete', 'username')
    expect(field('Password')).toHaveAttribute('autocomplete', 'new-password')
    expect(button('Register')).toHaveAttribute('type', 'submit')
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
  })

  it('has a link to the home page under the form', async () => {
    await renderAt('/register')

    const home = screen.getByRole('link', { name: 'Back home' })
    expect(home).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Login' }).compareDocumentPosition(home)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })

  it('shows all errors and focuses the first field', async () => {
    await renderAt('/register')

    fireEvent.click(button('Register'))

    await screen.findByText('Username is required')
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    await waitFor(() => expect(field('Username')).toHaveFocus())
  })

  it('creates the account and goes to the login page', async () => {
    const { router, store } = await renderAt('/register')
    fillAll()

    fireEvent.click(button('Register'))

    await screen.findByRole('heading', { level: 1, name: 'Login' })
    expect(router.state.location.pathname).toBe('/login')
    expect(await screen.findByText('Account created. You can log in now')).toBeInTheDocument()
    expect(store.getState().user.user).toBeNull()
    expect(field('Email').value).toBe('')
  })
})
