import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ColorPicker from '../ColorPicker'

const COLORS = ['#ff0000', '#00ff00']

const swatch = (color: string) => screen.getByRole('button', { name: `Color ${color}` })
const chosen = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[name="color"]')?.value

describe('ColorPicker', () => {
  it('shows the selected color and puts it into the form', () => {
    const { container } = render(
      <ColorPicker colors={COLORS} selected="#00ff00" onSelect={() => {}} />
    )

    expect(swatch('#00ff00')).toHaveAttribute('aria-pressed', 'true')
    expect(swatch('#ff0000')).toHaveAttribute('aria-pressed', 'false')
    expect(swatch('#ff0000')).toHaveStyle({ backgroundColor: '#ff0000' })
    expect(chosen(container)).toBe('#00ff00')
  })

  it('reports the clicked color without submitting the form', () => {
    const onSelect = vi.fn()
    render(<ColorPicker colors={COLORS} selected="#ff0000" onSelect={onSelect} />)

    fireEvent.click(swatch('#00ff00'))

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('#00ff00')
    expect(swatch('#00ff00')).toHaveAttribute('type', 'button')
  })
})

// jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
describe('ColorPicker focus', () => {
  it('has a dashed focus outline, so focus does not look like a second selection', () => {
    render(<ColorPicker colors={COLORS} selected="#ff0000" onSelect={() => {}} />)

    for (const color of COLORS) {
      expect(swatch(color)).toHaveClass(
        'focus-visible:outline-2',
        'focus-visible:outline-dashed',
        'focus-visible:outline-offset-4'
      )
    }
  })
})
