import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import mockup from '../../.docs/ui/html_mockup/about.html?raw'
import { find, shape } from '../test/mockup'
import About from './About'

// Tekst bez różnic w łamaniu wierszy między makietą a komponentem
const text = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim()

describe('About page', () => {
  it('has the heading "We love comfy", read as separate words', () => {
    render(<About />)

    expect(screen.getByRole('heading', { level: 1, name: 'We love comfy' })).toBeInTheDocument()
  })

  it('has the structure, classes and texts of the mockup', () => {
    const { container } = render(<About />)
    const page = container.firstElementChild as Element
    const expected = find(mockup, 'main > section')

    expect(shape(page)).toEqual(shape(expected))
    expect(text(page.querySelector('h1'))).toBe(text(expected.querySelector('h1')))
    expect(text(page.querySelector('p'))).toBe(text(expected.querySelector('p')))
  })
})
