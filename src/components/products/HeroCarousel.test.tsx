import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { featuredProducts } from '../../test/fixtures/products'
import { renderWithProviders } from '../../test/renderWithProviders'
import HeroCarousel from './HeroCarousel'

const region = () => screen.getByRole('region', { name: 'Featured products' })
const slides = () => Array.from(region().querySelectorAll('a'))
const button = (name: string) => within(region()).getByRole('button', { name })

// Widoczny jest jedyny slajd bez atrybutu "inert"
const shown = () => {
  const active = slides().filter((slide) => !slide.hasAttribute('inert'))
  expect(active).toHaveLength(1)
  return active[0]?.textContent
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

const focusByKeyboard = (element: HTMLElement) => {
  fireEvent.keyDown(document.body, { key: 'Tab' })
  act(() => element.focus())
}

const focusByMouse = (element: HTMLElement) => {
  fireEvent.mouseDown(element)
  act(() => element.focus())
}

const renderCarousel = (count = 5) =>
  renderWithProviders(<HeroCarousel products={featuredProducts(count)} />)

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('HeroCarousel slides', () => {
  it('links every slide to its product, with the image and the title', () => {
    renderCarousel()

    expect(slides().map((slide) => slide.getAttribute('href'))).toEqual([
      '/products/1',
      '/products/2',
      '/products/3',
      '/products/4',
      '/products/5',
    ])
    expect(within(region()).getByRole('img', { name: 'Product 2' })).toHaveAttribute(
      'src',
      'https://example.com/2.jpg'
    )
  })

  it('starts on the first slide and hides the others from keyboard and screen readers', () => {
    renderCarousel()

    expect(shown()).toBe('Product 1')
    expect(button('Go to slide 1')).toHaveAttribute('aria-current', 'true')
    expect(button('Go to slide 2')).not.toHaveAttribute('aria-current')
  })

  it('moves the track by one width per slide', () => {
    renderCarousel()

    fireEvent.click(button('Go to slide 3'))

    expect(slides()[0]?.parentElement).toHaveStyle({ transform: 'translateX(-200%)' })
  })
})

describe('HeroCarousel navigation', () => {
  it('goes forward and back, wrapping around at both ends', () => {
    renderCarousel(3)

    fireEvent.click(button('Previous slide'))
    expect(shown()).toBe('Product 3')

    fireEvent.click(button('Next slide'))
    expect(shown()).toBe('Product 1')

    fireEvent.click(button('Next slide'))
    expect(shown()).toBe('Product 2')
  })

  it('goes to the slide of a dot', () => {
    renderCarousel()

    fireEvent.click(button('Go to slide 4'))

    expect(shown()).toBe('Product 4')
    expect(button('Go to slide 4')).toHaveAttribute('aria-current', 'true')
  })
})

describe('HeroCarousel auto-advance', () => {
  it('advances every 5 seconds and wraps around', () => {
    renderCarousel(2)

    wait(4999)
    expect(shown()).toBe('Product 1')
    wait(1)
    expect(shown()).toBe('Product 2')
    wait(5000)
    expect(shown()).toBe('Product 1')
  })

  it.each(['Next slide', 'Go to slide 1'])('restarts the timer after "%s"', (name) => {
    renderCarousel()
    wait(4000)

    fireEvent.click(button(name))
    const afterClick = shown()
    wait(4999)
    expect(shown()).toBe(afterClick)

    wait(1)
    expect(shown()).not.toBe(afterClick)
  })

  it('pauses while the pointer is over it, also after a click', () => {
    renderCarousel()

    fireEvent.pointerEnter(region(), { pointerType: 'mouse' })
    fireEvent.click(button('Next slide'))
    wait(20_000)
    expect(shown()).toBe('Product 2')

    fireEvent.pointerLeave(region(), { pointerType: 'mouse' })
    wait(5000)
    expect(shown()).toBe('Product 3')
  })

  it('keeps advancing after a tap on a touch screen, which is not hovering', () => {
    renderCarousel()

    // Po dotknięciu przeglądarka udaje też najechanie myszą
    fireEvent.pointerEnter(region(), { pointerType: 'touch' })
    fireEvent.mouseEnter(region())
    fireEvent.click(button('Next slide'))
    wait(5000)

    expect(shown()).toBe('Product 3')
  })

  it('pauses while keyboard focus is inside and resumes when it leaves', () => {
    renderCarousel()

    focusByKeyboard(slides()[0] as HTMLElement)
    wait(20_000)
    expect(shown()).toBe('Product 1')

    // Przejście na inny element karuzeli nie wznawia przewijania
    focusByKeyboard(button('Next slide'))
    wait(20_000)
    expect(shown()).toBe('Product 1')

    act(() => button('Next slide').blur())
    wait(5000)
    expect(shown()).toBe('Product 2')
  })

  it('keeps advancing after a mouse click leaves focus on a button', () => {
    renderCarousel()

    focusByMouse(button('Next slide'))
    wait(5000)

    expect(shown()).toBe('Product 2')
  })

  it('does not advance when the user prefers reduced motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    renderCarousel()

    wait(20_000)
    expect(shown()).toBe('Product 1')

    fireEvent.click(button('Next slide'))
    expect(shown()).toBe('Product 2')
  })

  it('leaves no timer behind after unmounting', () => {
    const { unmount } = renderCarousel()
    expect(vi.getTimerCount()).toBeGreaterThan(0)

    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('HeroCarousel with few products', () => {
  it('has no controls and no timer for a single product', () => {
    renderCarousel(1)

    expect(within(region()).queryByRole('button')).not.toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('renders nothing without products', () => {
    renderCarousel(0)

    expect(screen.queryByRole('region', { name: 'Featured products' })).not.toBeInTheDocument()
  })
})

// jsdom nie liczy układu strony, więc sprawdzamy klasy, od których zależy wygląd
describe('HeroCarousel focus', () => {
  it('draws the focus outline inside a slide, because the carousel clips the outside', () => {
    renderCarousel()

    expect(slides()).toHaveLength(5)
    for (const slide of slides()) {
      expect(slide).toHaveClass('focus-visible:outline-2', 'focus-visible:-outline-offset-2')
    }
  })

  it('uses the yellow focus ring, which shows on photos and on the dark ground', () => {
    renderCarousel()

    expect(region()).toHaveClass('[--focus-ring:var(--color-secondary)]')
  })
})
