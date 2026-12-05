import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import About from '../About'

describe('About page', () => {
  it('has the heading "We love comfy", read as separate words', () => {
    render(<About />)

    expect(screen.getByRole('heading', { level: 1, name: 'We love comfy' })).toBeInTheDocument()
  })
})
