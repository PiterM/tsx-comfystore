import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { describe, expect, it } from 'vitest'
import { useAppDispatch, useAppSelector } from '../hooks'
import { setupStore } from '../store'
import { selectTheme, themeToggled } from '../userSlice'

describe('typed store hooks', () => {
  it('reads from the provided store and dispatches to it', () => {
    const store = setupStore()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    )
    const { result } = renderHook(
      () => ({ theme: useAppSelector(selectTheme), dispatch: useAppDispatch() }),
      { wrapper }
    )

    act(() => {
      result.current.dispatch(themeToggled())
    })

    expect(result.current.theme).toBe('dark')
  })
})

describe('setupStore', () => {
  it('creates independent stores', () => {
    const first = setupStore()

    first.dispatch(themeToggled())

    expect(selectTheme(setupStore().getState())).toBe('light')
  })

  it('accepts a preloaded state', () => {
    const user = { user: null, token: null, theme: 'dark', productsLayout: 'list' } as const

    expect(selectTheme(setupStore({ user }).getState())).toBe('dark')
  })
})
