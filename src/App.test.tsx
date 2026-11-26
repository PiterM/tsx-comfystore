import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { createGetContext } from './router/context'
import { routes } from './router/router'
import { setupStore } from './store/store'
import { loginSucceeded } from './store/userSlice'
import { installFakeAdapter } from './test/fakeAdapter'
import { user } from './test/fixtures/auth'
import { ordersResponse } from './test/fixtures/orders'
import { productsResponse, sofa } from './test/fixtures/products'
import { createTestQueryClient } from './test/renderWithProviders'

const renderApp = (path: string, store = setupStore()) => {
  const dependencies = { store, queryClient: createTestQueryClient() }
  const router = createMemoryRouter(routes, {
    initialEntries: [path],
    getContext: createGetContext(dependencies),
  })
  render(<App {...dependencies} router={router} />)
  return router
}

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })

const setScrollY = (value: number) =>
  Object.defineProperty(window, 'scrollY', { value, configurable: true })

const HOME = 'We are changing the way people shop'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  // Strona główna pobiera produkty
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
  // jsdom nie implementuje przewijania
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
  setScrollY(0)
  sessionStorage.clear()
  delete document.documentElement.dataset.theme
})

describe('App routes', () => {
  it.each([
    ['/', HOME],
    ['/about', 'We love comfy'],
    ['/products', 'Products'],
    ['/products/7', 'Reclining Sectional Sofa'],
    ['/cart', 'Your Cart Is Empty'],
    ['/checkout', 'Your Cart Is Empty'],
    ['/orders', 'Your Orders'],
    ['/login', 'Login'],
    ['/register', 'Register'],
  ])('renders %s inside a main landmark', async (path, name) => {
    // Strona produktu oczekuje jednego produktu, a nie listy
    if (path === '/products/7') api.replyWith({ status: 200, data: { data: sofa } })
    if (path === '/orders') api.replyWith({ status: 200, data: ordersResponse })
    // Zamówienia i płatność są tylko dla zalogowanych
    const store = setupStore()
    if (path === '/checkout' || path === '/orders') {
      store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
    }
    renderApp(path, store)

    // Układ logowania pojawia się dopiero razem z pobranym kodem strony
    const title = await heading(name)

    expect(screen.getByRole('main')).toContainElement(title)
  })

  it('has no page for logout and goes home instead', async () => {
    const router = renderApp('/logout')

    await heading(HOME)
    expect(router.state.location.pathname).toBe('/')
  })

  it('throws a 404 for an unknown address', async () => {
    const router = renderApp('/no-such-page')

    await waitFor(() =>
      expect(Object.values(router.state.errors ?? {})).toEqual([
        expect.objectContaining({ status: 404, statusText: 'Not Found' }),
      ])
    )
  })
})

describe('scroll restoration', () => {
  it('starts a new page at the top and restores the position on the way back', async () => {
    const router = renderApp('/')
    await heading(HOME)
    setScrollY(300)

    await act(() => router.navigate('/about'))
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0)

    setScrollY(0)
    await act(() => router.navigate(-1))
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 300)
  })
})

describe('header and theme', () => {
  it('shows the header on main pages only', async () => {
    const router = renderApp('/')
    await heading(HOME)
    expect(screen.getByRole('banner')).toBeInTheDocument()

    await act(() => router.navigate('/login'))

    await heading('Login')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  })

  it('applies the theme to the document and follows the toggle', async () => {
    renderApp('/')
    await heading(HOME)
    expect(document.documentElement).toHaveAttribute('data-theme', 'winter')

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))

    expect(document.documentElement).toHaveAttribute('data-theme', 'dracula')
  })
})

describe('toasts', () => {
  it('shows notifications beside the router, in the app theme', async () => {
    renderApp('/')
    await heading(HOME)
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark theme' }))

    act(() => {
      toast.success('Saved')
    })

    const message = await screen.findByRole('alert')
    expect(message).toHaveTextContent('Saved')
    expect(message.closest('.Toastify__toast')).toHaveClass('Toastify__toast-theme--dark')
    const container = message.closest<HTMLElement>('.Toastify__toast-container')
    expect(container).toHaveClass('Toastify__toast-container--top-right')
    expect(container).toHaveStyle({ zIndex: '500' })
  })
})
