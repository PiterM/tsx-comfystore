import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ordersKeys } from '../../queries/orders'
import { itemAdded } from '../../store/cartSlice'
import { setupPersistentStore } from '../../store/persistence'
import { loginSucceeded, themeToggled } from '../../store/userSlice'
import { user } from '../../test-utils/fixtures/auth'
import { createTestQueryClient } from '../../test-utils/renderWithProviders'
import { renderApp, setupAppTests } from '../../test-utils/renderApp'

setupAppTests()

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
    const { router } = renderApp('/about', { store, queryClient })
    await screen.findByRole('link', { name: 'Cart, 2 items' })
    expect(document.documentElement).toHaveAttribute('data-theme', 'dracula')
    // Strona główna pobiera produkty; tu liczy się samo wylogowanie
    queryClient.setQueryData(['products', 'featured'], {
      data: [],
      meta: { pagination: {}, categories: [], companies: [] },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    // Przekierowanie kończy się dopiero po pobraniu strony głównej
    await screen.findByRole('heading', { level: 1, name: 'Find a piece for your room' })
    expect(await screen.findByText('You are now logged out')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Orders' })).not.toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-theme', 'winter')
    expect(queryClient.getQueriesData({ queryKey: ordersKeys.all })).toEqual([])
    expect(router.state.location.pathname).toBe('/')
  })
})
