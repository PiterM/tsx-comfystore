import { useQueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useAppSelector } from '../../store/hooks'
import { selectUser, themeToggled } from '../../store/userSlice'
import { user } from '../fixtures/auth'
import { renderWithProviders } from '../renderWithProviders'

const Probe = () => {
  const loggedIn = useAppSelector(selectUser)
  const queryClient = useQueryClient()

  return (
    <p>
      {loggedIn?.username ?? 'guest'}: {queryClient.getQueryData<string>(['greeting']) ?? 'empty'}
    </p>
  )
}

describe('renderWithProviders', () => {
  it('provides a preloaded store and a query client', () => {
    const preloaded = { user, token: 'fake-token', theme: 'light', productsLayout: 'grid' } as const

    const { store } = renderWithProviders(<Probe />, { preloadedState: { user: preloaded } })

    expect(screen.getByText('jane: empty')).toBeInTheDocument()
    expect(selectUser(store.getState())).toEqual(user)
  })

  it('creates a fresh store and query client every time', () => {
    const first = renderWithProviders(<Probe />)
    first.store.dispatch(themeToggled())
    first.queryClient.setQueryData(['greeting'], 'hello')

    const second = renderWithProviders(<Probe />)

    expect(second.store).not.toBe(first.store)
    expect(second.store.getState().user.theme).toBe('light')
    expect(second.queryClient.getQueryData(['greeting'])).toBeUndefined()
  })

  it('renders inside a router at the requested address', () => {
    const Address = () => <p>{useLocation().pathname}</p>

    const { router } = renderWithProviders(<Address />, { path: '/about' })

    expect(screen.getByText('/about')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/about')
  })
})
