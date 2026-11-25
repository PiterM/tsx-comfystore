import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

// Pierwszy test TDD - weryfikuje, że komponent wyświetla komunikat powitalny
describe('App', () => {
  it('renders the "Hello world!" message', () => {
    render(<App />)

    expect(screen.getByText('Hello world!')).toBeInTheDocument()
  })
})
