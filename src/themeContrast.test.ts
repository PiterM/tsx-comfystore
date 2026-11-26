import { describe, expect, it } from 'vitest'
import css from './index.css?raw'

// WCAG AA dla zwykłego tekstu
const MIN_CONTRAST = 4.5

// Tła, na których leży tekst: karta, strona i ciemniejszy pasek tabeli
const BACKGROUNDS = {
  light: ['#ffffff', '#f5f0e8', '#efebe3'],
  dark: ['#1a1a1a', '#333333', '#3c3c3b'],
}

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))

const luminance = (rgb: number[]) => {
  const [r = 0, g = 0, b = 0] = rgb.map((value) => {
    const share = value / 255
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// "opacity" odpowiada klasom w rodzaju "text-surface/90"
const contrast = (text: string, background: string, opacity = 1) => {
  const under = channels(background)
  const over = channels(text).map((value, i) => value * opacity + (under[i] ?? 0) * (1 - opacity))
  const [light = 0, dark = 0] = [luminance(over), luminance(under)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

const textColor = (selector: string, name: string) => {
  const block = css.split(`${selector} {`)[1]?.split('}')[0] ?? ''
  const color = block.match(new RegExp(`--text-${name}: (#[0-9a-f]{6});`))?.[1]
  if (!color) throw new Error(`No --text-${name} in "${selector}"`)
  return color
}

describe('text colors', () => {
  it.each([
    ['light', "[data-theme='winter']"],
    ['dark', "[data-theme='dracula']"],
  ] as const)('are readable in the %s theme', (theme, selector) => {
    for (const background of BACKGROUNDS[theme]) {
      for (const name of ['surface', 'secondary']) {
        expect(contrast(textColor(selector, name), background)).toBeGreaterThanOrEqual(MIN_CONTRAST)
      }
    }
  })

  // Tylko szary: "Prev" i "Next" dostają pod kursorem ciemniejsze tło
  it('keep gray readable on the hover background of the light theme', () => {
    const surface = textColor("[data-theme='winter']", 'surface')

    expect(contrast(surface, '#eae5dd')).toBeGreaterThanOrEqual(MIN_CONTRAST)
  })

  it('keep the 90% labels of the dark theme readable', () => {
    const surface = textColor("[data-theme='dracula']", 'surface')

    for (const background of ['#1a1a1a', '#333333']) {
      expect(contrast(surface, background, 0.9)).toBeGreaterThanOrEqual(MIN_CONTRAST)
    }
  })

  // Np. górny pasek nagłówka: ciemny także w jasnym motywie
  it('keep gold readable on the dark bars', () => {
    expect(contrast(textColor('.bg-accent', 'secondary'), '#1a1a1a')).toBeGreaterThanOrEqual(
      MIN_CONTRAST
    )
  })
})
