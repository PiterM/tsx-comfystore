import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupStore } from '../store/store'
import { loginSucceeded } from '../store/userSlice'
import { installFakeAdapter } from '../test-utils/fakeAdapter'
import { user } from '../test-utils/fixtures/auth'
import { ordersResponse } from '../test-utils/fixtures/orders'
import { productsResponse, sofa } from '../test-utils/fixtures/products'
import { renderApp, setupAppTests } from '../test-utils/renderApp'

setupAppTests()

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })

const setScrollY = (value: number) =>
  Object.defineProperty(window, 'scrollY', { value, configurable: true })

const HOME = 'Find a piece for your room'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  // Strona główna pobiera produkty
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
})

afterEach(() => {
  api.restore()
  setScrollY(0)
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
    renderApp(path, { store })

    // Układ logowania pojawia się dopiero razem z pobranym kodem strony
    const title = await heading(name)

    expect(screen.getByRole('main')).toContainElement(title)
  })

  // SPEC.md 12: "<Page> · ComfyStore", na stronie produktu jego nazwa
  it.each([
    ['/', 'Home'],
    ['/about', 'About'],
    ['/products', 'Products'],
    ['/products/7', 'Reclining Sectional Sofa'],
    ['/cart', 'Cart'],
    ['/checkout', 'Checkout'],
    ['/orders', 'Orders'],
    ['/login', 'Login'],
    ['/register', 'Register'],
    ['/no-such-page', 'Page not found'],
  ])('gives %s its document title', async (path, name) => {
    if (path === '/products/7') api.replyWith({ status: 200, data: { data: sofa } })
    if (path === '/orders') api.replyWith({ status: 200, data: ordersResponse })
    const store = setupStore()
    if (path === '/checkout' || path === '/orders') {
      store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
    }
    if (path === '/no-such-page') vi.spyOn(console, 'error').mockImplementation(() => {})

    renderApp(path, { store })

    await waitFor(() => expect(document.title).toBe(`${name} · ComfyStore`))
  })

  it('has no page for logout and goes home instead', async () => {
    const { router } = renderApp('/logout')

    await heading(HOME)
    expect(router.state.location.pathname).toBe('/')
  })

  // Trasa "*" nie rzuca już 404: widok rysuje jej strona NotFound, a router nie ma błędu
  it('shows the NotFound page for an unknown address, without a router error', async () => {
    const { router } = renderApp('/no-such-page')

    await heading('Page not found')
    expect(router.state.errors).toBeNull()
  })
})

describe('scroll restoration', () => {
  it('starts a new page at the top and restores the position on the way back', async () => {
    const { router } = renderApp('/')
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
    const { router } = renderApp('/')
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

  // react-toastify zamyka powiadomienie z końcem animacji paska, więc to jej czas jest czasem życia
  it('keeps a notification for 2 seconds', async () => {
    renderApp('/')
    await heading(HOME)

    act(() => {
      toast.success('Saved')
    })

    const message = await screen.findByRole('alert')
    const bar = message.closest('.Toastify__toast')?.querySelector('.Toastify__progress-bar')
    expect(bar).toHaveStyle({ animationDuration: '2000ms' })
  })
})
