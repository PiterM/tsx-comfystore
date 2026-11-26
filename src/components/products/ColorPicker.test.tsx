import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ColorPicker from './ColorPicker'

const swatch = (color: string) => screen.getByRole('button', { name: `Color ${color}` })
const chosen = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[name="color"]')?.value

describe('ColorPicker', () => {
  it('selects the first color at the start', () => {
    const { container } = render(<ColorPicker colors={['#ff0000', '#00ff00']} />)

    expect(swatch('#ff0000')).toHaveAttribute('aria-pressed', 'true')
    expect(swatch('#00ff00')).toHaveAttribute('aria-pressed', 'false')
    expect(swatch('#00ff00')).toHaveStyle({ backgroundColor: '#00ff00' })
    expect(chosen(container)).toBe('#ff0000')
  })

  it('selects the clicked color without submitting the form', () => {
    const { container } = render(<ColorPicker colors={['#ff0000', '#00ff00']} />)

    fireEvent.click(swatch('#00ff00'))

    expect(swatch('#00ff00')).toHaveAttribute('aria-pressed', 'true')
    expect(swatch('#ff0000')).toHaveAttribute('aria-pressed', 'false')
    expect(chosen(container)).toBe('#00ff00')
    expect(swatch('#00ff00')).toHaveAttribute('type', 'button')
  })
})
