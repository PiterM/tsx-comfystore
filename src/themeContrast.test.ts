import { describe, expect, it } from 'vitest'
import css from './index.css?raw'

// WCAG AA dla zwykłego tekstu
const MIN_CONTRAST = 4.5
// WCAG AA dla obrysu fokusu i innych znaków, które nie są tekstem
const MIN_MARK_CONTRAST = 3

// Tła, na których leży tekst: karta, strona i ciemniejszy pasek tabeli
const BACKGROUNDS = {
  light: ['#ffffff', '#eef0ee', '#e9ebea'],
  dark: ['#1b1e26', '#101217', '#1c1f24'],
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

// Pierwszy blok o danym selektorze, w którym jest dana zmienna
const cssColor = (selector: string, variable: string) => {
  const pattern = new RegExp(`${variable}: (#[0-9a-f]{6});`)
  const color = css
    .split(`${selector} {`)
    .slice(1)
    .map((rest) => rest.split('}')[0]?.match(pattern)?.[1])
    .find(Boolean)
  if (!color) throw new Error(`No ${variable} in "${selector}"`)
  return color
}

const THEMES = [
  ['light', "[data-theme='winter']", '@theme'],
  ['dark', "[data-theme='dracula']", "[data-theme='dracula']"],
] as const

// Kolor, który nie zależy od motywu
const token = (name: string) => cssColor('@theme', `--color-${name}`)

describe('text colors', () => {
  it.each(THEMES)('are readable in the %s theme', (theme, selector) => {
    for (const background of BACKGROUNDS[theme]) {
      for (const name of ['surface', 'secondary']) {
        expect(contrast(cssColor(selector, `--text-${name}`), background)).toBeGreaterThanOrEqual(
          MIN_CONTRAST
        )
      }
    }
  })

  // Tylko szary: "Prev" i "Next" dostają pod kursorem ciemniejsze tło
  it('keep gray readable on the hover background of the light theme', () => {
    const surface = cssColor("[data-theme='winter']", '--text-surface')

    expect(contrast(surface, '#e4e6e6')).toBeGreaterThanOrEqual(MIN_CONTRAST)
  })

  it('keep the 90% labels of the dark theme readable', () => {
    const surface = cssColor("[data-theme='dracula']", '--text-surface')

    for (const background of ['#1b1e26', '#101217']) {
      expect(contrast(surface, background, 0.9)).toBeGreaterThanOrEqual(MIN_CONTRAST)
    }
  })

  // Metka: ciemny napis na żółtym, w obu motywach
  it('keep the text of a tag readable', () => {
    expect(contrast(token('accent'), token('secondary'))).toBeGreaterThanOrEqual(MIN_CONTRAST)
  })

  // Górny pasek nagłówka i licznik koszyka
  it.each(THEMES)('keep the text on the rack readable in the %s theme', (_theme, _text, block) => {
    for (const text of [token('primary'), token('neutral')]) {
      expect(contrast(text, cssColor(block, '--color-rack'))).toBeGreaterThanOrEqual(MIN_CONTRAST)
    }
  })
})

describe('focus ring', () => {
  it.each(THEMES)('stands out from the backgrounds of the %s theme', (theme, selector) => {
    for (const background of BACKGROUNDS[theme]) {
      expect(contrast(cssColor(selector, '--focus-ring'), background)).toBeGreaterThanOrEqual(
        MIN_MARK_CONTRAST
      )
    }
  })

  it.each(THEMES)('stands out from the rack in the %s theme', (_theme, _selector, block) => {
    const ring = cssColor('.bg-rack', '--focus-ring')

    expect(contrast(ring, cssColor(block, '--color-rack'))).toBeGreaterThanOrEqual(
      MIN_MARK_CONTRAST
    )
  })
})
