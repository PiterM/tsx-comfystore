import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { createMemoryRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import App from '../App'
import { ordersKeys } from '../queries/orders'
import { itemAdded } from '../store/cartSlice'
import { setupStore } from '../store/store'
import { loginSucceeded, selectToken } from '../store/userSlice'
import { installFakeAdapter } from '../test/fakeAdapter'
import { user } from '../test/fixtures/auth'
import { ordersResponse } from '../test/fixtures/orders'
import { createTestQueryClient } from '../test/renderWithProviders'
import { createGetContext } from './context'
import { routes } from './router'

let api: ReturnType<typeof installFakeAdapter>

const session = { jwt: 'new-token', user }

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: session })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  api.restore()
  vi.restoreAllMocks()
  act(() => toast.dismiss())
})

// Prawdziwe drzewo tras z dodanymi polami jednej trasy
const withRoute = (tree: RouteObject[], path: string, extra: RouteObject): RouteObject[] =>
  tree.map((route) => {
    if (route.path === path) return { ...route, ...extra } as RouteObject
    if (!route.children) return route
    return { ...route, children: withRoute(route.children, path, extra) } as RouteObject
  })

const setup = (path: string, { loggedIn = false, tree = routes } = {}) => {
  const store = setupStore()
  if (loggedIn) store.dispatch(loginSucceeded({ user, token: 'old-token' }))
  const queryClient = createTestQueryClient()
  const router = createMemoryRouter(tree, {
    initialEntries: [path],
    getContext: createGetContext({ store, queryClient }),
  })
  render(<App store={store} queryClient={queryClient} router={router} />)

  const location = () => `${router.state.location.pathname}${router.state.location.search}`
  return { store, queryClient, router, location }
}

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })

const logIn = () => {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: user.email } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret-1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Login' }))
}

describe('requireAuth', () => {
  it.each([
    ['/checkout', '/login?redirectTo=%2Fcheckout'],
    ['/orders', '/login?redirectTo=%2Forders'],
    ['/orders?page=2', '/login?redirectTo=%2Forders%3Fpage%3D2'],
  ])('sends a visitor of %s to the login page', async (path, target) => {
    const { location } = setup(path)

    await heading('Login')
    expect(location()).toBe(target)
    expect(await screen.findByText('Please log in to continue')).toBeInTheDocument()
  })

  // Przy wejściu prosto na chronioną stronę przekierowanie wyprzedza pojawienie się aplikacji
  it('shows the notification also when it was raised before the app', async () => {
    const dependencies = { store: setupStore(), queryClient: createTestQueryClient() }
    const router = createMemoryRouter(routes, {
      initialEntries: ['/orders'],
      getContext: createGetContext(dependencies),
    })
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))

    // Jak w main.tsx: StrictMode przy korzeniu montuje wszystko dwukrotnie
    render(
      <StrictMode>
        <App {...dependencies} router={router} />
      </StrictMode>
    )

    expect(await screen.findByText('Please log in to continue')).toBeInTheDocument()
  })

  it.each([
    ['/checkout', 'Your Cart Is Empty'],
    ['/orders', 'Your Orders'],
  ])('lets a logged-in user open %s', async (path, name) => {
    api.replyWith({ status: 200, data: ordersResponse })
    const { location } = setup(path, { loggedIn: true })

    await heading(name)
    expect(location()).toBe(path)
  })

  it('brings the user back after logging in from the cart', async () => {
    const { store, location, router } = setup('/cart')
    act(() => {
      store.dispatch(
        itemAdded({
          productID: 1,
          title: 'Sofa',
          company: 'Artifex',
          image: 'https://example.com/sofa.jpg',
          price: '12999',
          productColor: '#ff0000',
          amount: 1,
        })
      )
    })
    fireEvent.click(await screen.findByRole('link', { name: 'PROCEED TO CHECKOUT' }))
    await heading('Login')

    logIn()

    await heading('Place Your Order')
    expect(location()).toBe('/checkout')
    // Przycisk wstecz nie wraca do formularza logowania
    await act(() => router.navigate(-1))
    expect(location()).toBe('/cart')
  })

  it('does not run the action of a protected route for a visitor', async () => {
    const action = vi.fn(() => null)
    const { router, location } = setup('/about', {
      tree: withRoute(routes, 'checkout', { action }),
    })
    await heading('We love comfy')

    await act(() => router.navigate('/checkout', { formMethod: 'post', formData: new FormData() }))

    await heading('Login')
    expect(action).not.toHaveBeenCalled()
    expect(location()).toBe('/login?redirectTo=%2Fcheckout')
  })
})

describe('guestOnly', () => {
  it.each(['/login', '/register', '/login?redirectTo=%2Forders'])(
    'sends a logged-in user from %s home',
    async (path) => {
      api.replyWith({
        status: 200,
        data: { data: [], meta: { pagination: {}, categories: [], companies: [] } },
      })
      const { location } = setup(path, { loggedIn: true })

      await heading('We are changing the way people shop')
      expect(location()).toBe('/')
    }
  )

  it('ignores a redirect to another site after logging in', async () => {
    const { location } = setup('/login?redirectTo=https%3A%2F%2Fevil.example')
    await heading('Login')
    api.replyWith({
      status: 200,
      data: { ...session, data: [], meta: { pagination: {}, categories: [], companies: [] } },
    })

    logIn()

    await heading('We are changing the way people shop')
    expect(location()).toBe('/')
  })
})

describe('expired session', () => {
  const failing = (status: number) => () => {
    throw new ApiError('Rejected', status)
  }

  const expectExpired = async (queryClient: ReturnType<typeof createTestQueryClient>) => {
    await heading('Login')
    expect(await screen.findByText('Session expired')).toBeInTheDocument()
    expect(queryClient.getQueriesData({ queryKey: ordersKeys.all })).toEqual([])
  }

  it.each([401, 403])('ends the session when loading the orders answers %i', async (status) => {
    const tree = withRoute(routes, 'orders', { loader: failing(status) })
    const { store, queryClient, router, location } = setup('/about', { loggedIn: true, tree })
    queryClient.setQueryData([...ordersKeys.user(user.id), 1], { data: [] })
    await heading('We love comfy')

    await act(() => router.navigate('/orders'))

    await expectExpired(queryClient)
    expect(location()).toBe('/login?redirectTo=%2Forders')
    expect(selectToken(store.getState())).toBeNull()
  })

  it('ends the session when an action answers 401', async () => {
    const tree = withRoute(routes, 'checkout', { action: failing(401) })
    const { store, queryClient, router } = setup('/checkout', { loggedIn: true, tree })
    await heading('Your Cart Is Empty')

    await act(() => router.navigate('/checkout', { formMethod: 'post', formData: new FormData() }))

    await expectExpired(queryClient)
    expect(selectToken(store.getState())).toBeNull()
  })

  it('also works on the first load', async () => {
    const tree = withRoute(routes, 'orders', { loader: failing(401) })
    const { queryClient, location } = setup('/orders', { loggedIn: true, tree })

    await expectExpired(queryClient)
    expect(location()).toBe('/login?redirectTo=%2Forders')
  })

  it('keeps the session after other errors', async () => {
    const tree = withRoute(routes, 'orders', { loader: failing(500) })
    const { store } = setup('/orders', { loggedIn: true, tree })

    await heading('Something went wrong')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(selectToken(store.getState())).toBe('old-token')
  })
})
