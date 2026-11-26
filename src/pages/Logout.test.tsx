import { act, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { toast } from 'react-toastify'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { ordersKeys } from '../queries/orders'
import { createGetContext } from '../router/context'
import { routes } from '../router/router'
import { itemAdded } from '../store/cartSlice'
import { setupPersistentStore } from '../store/persistence'
import { loginSucceeded, themeToggled } from '../store/userSlice'
import { user } from '../test/fixtures/auth'
import { createTestQueryClient } from '../test/renderWithProviders'

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.theme
  act(() => toast.dismiss())
})

const line = {
  productID: 1,
  title: 'Sofa',
  company: 'Artifex',
  image: 'https://example.com/sofa.jpg',
  price: '12999',
  productColor: '#ff0000',
  amount: 2,
}

describe('logging out from the header', () => {
  it('returns to the anonymous cart and theme and forgets the orders', async () => {
    const store = setupPersistentStore()
    store.dispatch(loginSucceeded({ user, token: 'fake-token' }))
    store.dispatch(themeToggled())
    store.dispatch(itemAdded(line))
    const queryClient = createTestQueryClient()
    queryClient.setQueryData([...ordersKeys.user(user.id), 1], { data: [] })
    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
      getContext: createGetContext({ store, queryClient }),
    })
    render(<App store={store} queryClient={queryClient} router={router} />)
    await screen.findByRole('link', { name: 'Cart, 2 items' })
    expect(document.documentElement).toHaveAttribute('data-theme', 'dracula')
    // Strona główna pobiera produkty; tu liczy się samo wylogowanie
    queryClient.setQueryData(['products', 'featured'], {
      data: [],
      meta: { pagination: {}, categories: [], companies: [] },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    // Przekierowanie kończy się dopiero po pobraniu strony głównej
    await screen.findByRole('heading', { level: 1, name: 'We are changing the way people shop' })
    expect(await screen.findByText('You are now logged out')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-theme', 'winter')
    expect(queryClient.getQueriesData({ queryKey: ordersKeys.all })).toEqual([])
    expect(router.state.location.pathname).toBe('/')
  })
})
