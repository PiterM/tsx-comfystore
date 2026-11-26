import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mockup from '../../.docs/ui/html_mockup/product-detail.html?raw'
import { selectCartItems } from '../store/cartSlice'
import { installFakeAdapter } from '../test/fakeAdapter'
import { barStool, sofa } from '../test/fixtures/products'
import { classes, find, shape } from '../test/mockup'
import type { Shape } from '../test/mockup'
import { renderApp, setupAppTests } from '../test/renderApp'

setupAppTests()

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: { data: sofa } })
})

afterEach(() => {
  api.restore()
})

const renderDetail = (path = '/products/1') => {
  const { router, store } = renderApp(path)
  return { router, items: () => selectCartItems(store.getState()) }
}

const title = (name = 'Reclining Sectional Sofa') =>
  screen.findByRole('heading', { level: 1, name })
const amount = () => screen.getByLabelText<HTMLSelectElement>('Amount')
const swatch = (color: string) => screen.getByRole('button', { name: `Color ${color}` })
const addToBag = () => fireEvent.click(screen.getByRole('button', { name: 'Add to bag' }))
const badge = (name: string) => screen.findByRole('link', { name })

describe('Product detail page', () => {
  it('shows the product', async () => {
    renderDetail()

    await title()
    expect(screen.getByRole('img', { name: 'Reclining Sectional Sofa' })).toHaveAttribute(
      'src',
      'https://example.com/sofa.jpg'
    )
    expect(screen.getByText('Artifex')).toBeInTheDocument()
    expect(screen.getByText('$129.99')).toBeInTheDocument()
    expect(screen.getByText('A sofa for tests.')).toBeInTheDocument()
    expect(swatch('#FF6B6B')).toHaveAttribute('aria-pressed', 'true')
  })

  // Link z koszyka podaje kolor pozycji w adresie
  it('selects the color named in the address', async () => {
    const { items } = renderDetail('/products/1?color=%234ECDC4')
    await title()

    expect(swatch('#4ECDC4')).toHaveAttribute('aria-pressed', 'true')
    expect(swatch('#FF6B6B')).toHaveAttribute('aria-pressed', 'false')

    addToBag()

    await badge('Cart, 1 item')
    expect(items()).toMatchObject([{ productColor: '#4ECDC4' }])
  })

  it.each(['%23000000', 'red', ''])(
    'selects the first color when the address names %j, which the product does not have',
    async (color) => {
      renderDetail(`/products/1?color=${color}`)
      await title()

      expect(swatch('#FF6B6B')).toHaveAttribute('aria-pressed', 'true')
    }
  )

  it('follows the color when only the address changes', async () => {
    const { router } = renderDetail()
    await title()

    await act(() => router.navigate('/products/1?color=%234ECDC4'))

    expect(swatch('#4ECDC4')).toHaveAttribute('aria-pressed', 'true')
  })

  it('has a breadcrumb back to the home page and the products', async () => {
    renderDetail()
    await title()
    const breadcrumb = within(screen.getByRole('navigation', { name: 'Breadcrumb' }))

    expect(breadcrumb.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(breadcrumb.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products')
    // Ukośniki to ozdoba; czytnik ekranu nie powinien ich czytać
    expect(breadcrumb.getByText('/')).toHaveAttribute('aria-hidden', 'true')
  })

  it('offers 1 to 10 pieces', async () => {
    renderDetail()
    await title()

    expect(Array.from(amount().options, (option) => option.value)).toEqual(
      Array.from({ length: 10 }, (_, index) => String(index + 1))
    )
    expect(amount().value).toBe('1')
  })

  it('adds to the bag, stays on the page and updates the badge', async () => {
    const { router, items } = renderDetail()
    await title()
    fireEvent.click(swatch('#4ECDC4'))
    fireEvent.change(amount(), { target: { value: '3' } })

    addToBag()

    await badge('Cart, 3 items')
    expect(await screen.findByText('Item added to your cart')).toBeInTheDocument()
    expect(items()).toMatchObject([{ productColor: '#4ECDC4', amount: 3 }])
    expect(router.state.location.pathname).toBe('/products/1')
    expect(api.requests).toHaveLength(1)

    addToBag()
    await badge('Cart, 6 items')
  })

  it('starts with the first color and amount of another product', async () => {
    const { router } = renderDetail()
    await title()
    fireEvent.click(swatch('#4ECDC4'))
    fireEvent.change(amount(), { target: { value: '5' } })

    api.replyWith({ status: 200, data: { data: barStool } })
    await act(() => router.navigate('/products/18'))

    await title('Bar Stool Set')
    expect(swatch('#FF4500')).toHaveAttribute('aria-pressed', 'true')
    expect(amount().value).toBe('1')
  })

  it.each([
    ['/products/999', 1],
    ['/products/abc', 0],
  ])('says "Product not found" at %s', async (path, requests) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    api.replyWith({ status: 404 })
    renderDetail(path)

    await title('Product not found')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(api.requests).toHaveLength(requests)
  })
})

const children = (node: Shape | undefined) => node?.children ?? []

// Zamierzone różnice względem makiety
const SWATCH_FOCUS = [
  'focus-visible:outline-2',
  'focus-visible:outline-dashed',
  'focus-visible:outline-offset-4',
  'focus-visible:outline-accent',
  'dark:focus-visible:outline-secondary',
]

describe('Product detail matches the mockup', () => {
  it('has the classes of the breadcrumb', async () => {
    renderDetail()
    await title()
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
    const expected = find(mockup, 'main > div:first-child')

    expect(shape(breadcrumb.firstElementChild as Element)).toEqual(shape(expected))
  })

  it('has the classes of the image and the description column', async () => {
    renderDetail()
    await title()
    const layout = screen.getByRole('img', { name: sofa.attributes.title }).parentElement as Element
    const expected = find(mockup, 'main > div:last-child')

    expect(classes(layout)).toEqual(classes(expected))
    const [image, column] = Array.from(layout.children)
    const [expectedImage, expectedColumn] = Array.from(expected.children)
    expect(classes(image as Element)).toEqual(classes(expectedImage as Element))
    // Tytuł, firma, cena i opis stoją przed formularzem
    const [heading = [], company = [], ...texts] = Array.from(
      expectedColumn?.children ?? [],
      classes
    ).slice(0, 4)
    // Bardzo długie słowo w tytule lub nazwie firmy ma się zawinąć, jak na kartach produktów
    expect(Array.from(column?.children ?? [], classes).slice(0, 4)).toEqual([
      [...heading, 'wrap-break-word'].sort(),
      [...company, 'wrap-break-word'].sort(),
      ...texts,
    ])
  })

  it('has the classes of the colors and the button', async () => {
    renderDetail()
    await title()
    const colors = screen.getByText('Colors').parentElement as Element
    const expected = shape(find(mockup, 'p', 'Colors').parentElement as Element)
    const [selected, other] = children(children(expected)[1])

    const [label, row] = Array.from(colors.children)
    expect(classes(colors)).toEqual(expected.classes)
    expect(classes(label as Element)).toEqual(children(expected)[0]?.classes)
    expect(classes(row as Element)).toEqual(children(expected)[1]?.classes)
    // W makiecie próbki to <span>, tutaj przyciski z ramką fokusu
    expect(classes(swatch('#FF6B6B'))).toEqual(
      [...(selected?.classes ?? []), ...SWATCH_FOCUS].sort()
    )
    expect(classes(swatch('#4ECDC4'))).toEqual([...(other?.classes ?? []), ...SWATCH_FOCUS].sort())
    expect(classes(screen.getByRole('button', { name: 'Add to bag' }))).toEqual(
      classes(find(mockup, 'a', 'Add to bag'))
    )
    expect(amount().closest('.mt-6')?.className).toBe('mt-6 max-w-[160px]')
  })
})
