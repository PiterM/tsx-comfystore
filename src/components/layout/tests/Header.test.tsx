import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { redirect } from 'react-router'
import type { ActionFunction } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { setupStore } from '../../../store/store'
import { itemAdded } from '../../../store/cartSlice'
import { loggedOut, selectTheme } from '../../../store/userSlice'
import type { UserState } from '../../../store/userSlice'
import { user } from '../../../test-utils/fixtures/auth'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import Header from '../Header'

const loggedIn: UserState = {
  user,
  token: 'fake-token',
  theme: 'light',
  productsLayout: 'grid',
}

const line = {
  productID: 1,
  title: 'Sofa',
  company: 'Modenza',
  image: 'sofa.jpg',
  price: '17999',
  productColor: '#000000',
  amount: 2,
}

const mainNav = () => screen.getByRole('navigation', { name: 'Main' })
const mobileNav = () => screen.queryByRole('navigation', { name: 'Mobile' })
const menuButton = () => screen.getByRole('button', { name: 'Menu' })
const linkNames = (container: HTMLElement) =>
  within(container)
    .getAllByRole('link')
    .map((link) => link.textContent)

const PUBLIC_ITEMS = ['Home', 'About', 'Products', 'Cart']
const ALL_ITEMS = [...PUBLIC_ITEMS, 'Checkout', 'Orders']

describe('Header top bar', () => {
  it('offers login and registration to a logged-out user', () => {
    renderWithProviders(<Header />)

    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register')
    expect(screen.queryByText(/hello/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument()
  })

  it('greets a logged-in user by name', () => {
    renderWithProviders(<Header />, { preloadedState: { user: loggedIn } })

    expect(screen.getByText('Hello, jane')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Register' })).not.toBeInTheDocument()
  })

  it('posts to /logout when Logout is pressed', async () => {
    const action = vi.fn<ActionFunction>(() => null)
    renderWithProviders(<Header />, {
      preloadedState: { user: loggedIn },
      routes: [{ path: '/logout', action, element: null }],
    })

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => expect(action).toHaveBeenCalled())
    expect(action.mock.calls[0]?.[0].request.method).toBe('POST')
  })

  it('disables Logout while logging out, so it is sent once', async () => {
    // Akcja, która nie kończy się w trakcie testu
    const action = vi.fn<ActionFunction>(() => new Promise(() => {}))
    renderWithProviders(<Header />, {
      preloadedState: { user: loggedIn },
      routes: [{ path: '/logout', action, element: null }],
    })
    const logout = screen.getByRole('button', { name: 'Logout' })
    expect(logout).toBeEnabled()

    fireEvent.click(logout)

    await waitFor(() => expect(logout).toBeDisabled())
    fireEvent.click(logout)
    expect(action).toHaveBeenCalledTimes(1)
  })

  it('keeps Logout enabled while another page is loading', () => {
    const { router } = renderWithProviders(<Header />, {
      preloadedState: { user: loggedIn },
      routes: [{ path: '/about', loader: () => new Promise(() => {}), element: null }],
    })

    fireEvent.click(within(mainNav()).getByRole('link', { name: 'About' }))

    expect(router.state.navigation.state).toBe('loading')
    expect(screen.getByRole('button', { name: 'Logout' })).toBeEnabled()
  })

  // Przycisk Logout znika, więc fokus przechodzi na to, co pojawia się w jego miejscu
  it('moves the focus to Login after logging out', async () => {
    const store = setupStore({ user: loggedIn })
    const action = () => {
      store.dispatch(loggedOut())
      return redirect('/')
    }
    renderWithProviders(<Header />, {
      store,
      path: '/about',
      routes: [{ path: '/logout', action, element: null }],
    })
    const logout = screen.getByRole('button', { name: 'Logout' })
    logout.focus()

    fireEvent.click(logout)

    await waitFor(() => expect(screen.getByRole('link', { name: 'Login' })).toHaveFocus())
  })

  it('leaves the focus alone when the session ends without Logout', () => {
    const { store } = renderWithProviders(<Header />, { preloadedState: { user: loggedIn } })
    const toggle = screen.getByRole('button', { name: /^Switch to/ })
    toggle.focus()

    act(() => {
      store.dispatch(loggedOut())
    })

    expect(toggle).toHaveFocus()
  })

  it('takes no focus when a logged-out user opens the page', () => {
    renderWithProviders(<Header />)

    expect(document.body).toHaveFocus()
  })
})

describe('Header navigation', () => {
  it('links the logo to the home page', () => {
    renderWithProviders(<Header />, { path: '/about' })

    expect(screen.getByRole('link', { name: 'ComfyStore home' })).toHaveAttribute('href', '/')
  })

  it('shows the name of the store as the logo', () => {
    renderWithProviders(<Header />)

    expect(screen.getByRole('link', { name: 'ComfyStore home' })).toHaveTextContent('ComfyStore')
  })

  // jsdom nie liczy stylów, więc sprawdzamy klasy stonowanego podświetlenia (SPEC.md 3.6)
  it.each([
    ['the desktop menu', () => mainNav()],
    ['the mobile menu', () => mobileNav() as HTMLElement],
  ])('marks the current page, hover and focus quietly in %s', (_menu, nav) => {
    renderWithProviders(<Header />, { path: '/about' })
    fireEvent.click(menuButton())

    const current = within(nav()).getByRole('link', { name: 'About' })
    const other = within(nav()).getByRole('link', { name: 'Home' })

    // Sam jasny podkład byłby słabym znakiem, więc bieżąca strona jest też pogrubiona
    expect(current).toHaveClass('bg-secondary/25', 'font-bold')
    expect(current).not.toHaveClass('bg-secondary')
    expect(other).toHaveClass('hover:bg-secondary/15', 'focus-visible:bg-secondary/15')
    expect(other).not.toHaveClass('hover:bg-secondary', 'font-bold')
    // Obrys fokusu zostaje, tylko cieńszy i w ciemniejszym złocie
    for (const link of [current, other]) {
      expect(link).toHaveClass(
        'focus-visible:outline-1',
        'focus-visible:outline-(--text-secondary)'
      )
    }
  })

  it('hides Checkout and Orders from a logged-out user', () => {
    renderWithProviders(<Header />)

    expect(linkNames(mainNav())).toEqual(PUBLIC_ITEMS)
  })

  it('shows all pages to a logged-in user', () => {
    renderWithProviders(<Header />, { preloadedState: { user: loggedIn } })

    expect(linkNames(mainNav())).toEqual(ALL_ITEMS)
  })

  it.each([
    ['/', 'Home'],
    ['/about', 'About'],
    ['/products', 'Products'],
    ['/products/7', 'Products'],
    ['/cart', 'Cart'],
  ])('marks only the current section on %s', (path, name) => {
    renderWithProviders(<Header />, { path })

    const current = within(mainNav())
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual([name])
  })
})

describe('Header cart badge', () => {
  it('shows zero for an empty cart', () => {
    renderWithProviders(<Header />)

    const cart = screen.getByRole('link', { name: 'Cart, 0 items' })
    expect(cart).toHaveAttribute('href', '/cart')
    expect(cart).toHaveTextContent('0')
  })

  it('shows the sum of amounts and follows the cart', () => {
    const store = setupStore()
    store.dispatch(itemAdded({ ...line, amount: 1 }))
    renderWithProviders(<Header />, { store })
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toHaveTextContent('1')

    act(() => {
      store.dispatch(itemAdded({ ...line, productColor: '#ffffff' }))
    })

    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toHaveTextContent('3')
  })
})

describe('Header theme toggle', () => {
  it('switches between the light and the dark theme', () => {
    const { store } = renderWithProviders(<Header />)
    const toDark = screen.getByRole('button', { name: 'Switch to dark theme' })
    expect(toDark.querySelector('[data-icon]')).toHaveAttribute('data-icon', 'moon')

    fireEvent.click(toDark)

    expect(selectTheme(store.getState())).toBe('dark')
    const toLight = screen.getByRole('button', { name: 'Switch to light theme' })
    expect(toLight.querySelector('[data-icon]')).toHaveAttribute('data-icon', 'sun')
  })
})

describe('Header mobile menu', () => {
  it('is closed until the menu button opens it, and closes again', () => {
    renderWithProviders(<Header />)
    expect(mobileNav()).not.toBeInTheDocument()
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(menuButton())

    expect(mobileNav()).toBeInTheDocument()
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton()).toHaveAttribute('aria-controls', mobileNav()?.id)

    fireEvent.click(menuButton())

    expect(mobileNav()).not.toBeInTheDocument()
  })

  it.each([
    ['logged out', undefined, PUBLIC_ITEMS],
    ['logged in', { user: loggedIn }, ALL_ITEMS],
  ])('lists the same pages as the desktop menu when %s', (_state, preloadedState, items) => {
    renderWithProviders(<Header />, { preloadedState })

    fireEvent.click(menuButton())

    expect(linkNames(mobileNav() as HTMLElement)).toEqual(items)
  })

  it.each([
    ['another page', 'About', '/about'],
    ['the current page', 'Home', '/'],
  ])('closes after navigating to %s', async (_target, name, pathname) => {
    const { router } = renderWithProviders(<Header />)
    fireEvent.click(menuButton())

    fireEvent.click(within(mobileNav() as HTMLElement).getByRole('link', { name }))

    await waitFor(() => expect(mobileNav()).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe(pathname)
  })

  it('closes as soon as a link is tapped, before a slow page has loaded', () => {
    const { router } = renderWithProviders(<Header />, {
      // Loader, który nie kończy się w trakcie testu
      routes: [{ path: '/about', loader: () => new Promise(() => {}), element: null }],
    })
    fireEvent.click(menuButton())

    fireEvent.click(within(mobileNav() as HTMLElement).getByRole('link', { name: 'About' }))

    expect(mobileNav()).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  // Menu znika razem z klikniętym linkiem, więc fokus wraca na przycisk, który je otworzył
  it('returns the focus to the menu button after following a link', () => {
    renderWithProviders(<Header />)
    fireEvent.click(menuButton())
    const link = within(mobileNav() as HTMLElement).getByRole('link', { name: 'About' })
    link.focus()

    fireEvent.click(link)

    expect(menuButton()).toHaveFocus()
  })

  it.each([
    ['on the menu button', () => menuButton()],
    [
      'on a link of the menu',
      () => within(mobileNav() as HTMLElement).getByRole('link', { name: 'About' }),
    ],
  ])('closes on Escape with the focus %s and gives the focus to the button', (_where, target) => {
    renderWithProviders(<Header />)
    fireEvent.click(menuButton())
    const focused = target()
    focused.focus()

    fireEvent.keyDown(focused, { key: 'Escape' })

    expect(mobileNav()).not.toBeInTheDocument()
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton()).toHaveFocus()
  })

  it('ignores other keys, and Escape while closed', () => {
    renderWithProviders(<Header />)
    const toggle = screen.getByRole('button', { name: /^Switch to/ })
    toggle.focus()

    fireEvent.keyDown(toggle, { key: 'Escape' })

    // Zamknięte menu nie zabiera fokusu
    expect(toggle).toHaveFocus()

    fireEvent.click(menuButton())
    fireEvent.keyDown(menuButton(), { key: 'Tab' })

    expect(mobileNav()).toBeInTheDocument()
  })

  it('does not reopen when going back to the page where it was open', async () => {
    const { router } = renderWithProviders(<Header />)
    fireEvent.click(menuButton())
    await act(() => router.navigate('/about'))

    await act(() => router.navigate(-1))

    expect(mobileNav()).not.toBeInTheDocument()
  })
})
