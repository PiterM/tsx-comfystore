import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import about from '../../../.docs/ui/html_mockup/about.html?raw'
import cartEmpty from '../../../.docs/ui/html_mockup/cart-empty.html?raw'
import cart from '../../../.docs/ui/html_mockup/cart.html?raw'
import home from '../../../.docs/ui/html_mockup/index.html?raw'
import login from '../../../.docs/ui/html_mockup/login.html?raw'
import productsEmpty from '../../../.docs/ui/html_mockup/products-empty.html?raw'
import AuthLayout from '../../layouts/AuthLayout'
import { renderWithProviders } from '../../test/renderWithProviders'
import Button from './Button'
import ButtonLink from './ButtonLink'
import Card from './Card'
import EmptyState from './EmptyState'
import PageContainer from './PageContainer'
import SectionTitle from './SectionTitle'

// Kryterium zadania 3.1: klasy komponentów są takie same jak w makietach

const find = (html: string, selector: string, text?: string) => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  const found = Array.from(page.querySelectorAll(selector)).find(
    (element) => text === undefined || element.textContent?.trim() === text
  )
  // Bez tego błędny selektor dałby test, który niczego nie sprawdza
  if (!found) throw new Error(`No ${selector} "${text ?? ''}" in the mockup`)
  return found
}

const classes = (element: Element) => Array.from(element.classList).sort()

// Znaczniki i klasy całego drzewa; zawartość ikon nie jest porównywana
type Shape = { tag: string; classes?: string[]; children?: Shape[] }
const shape = (element: Element): Shape => {
  const tag = element.tagName.toLowerCase()
  if (tag === 'svg') return { tag }
  return { tag, classes: classes(element), children: Array.from(element.children).map(shape) }
}

const rendered = (ui: ReactElement) => {
  const { container } = renderWithProviders(ui)
  return Array.from(container.children)
}

// Przypadki są obiektami, bo JSX w tablicach wymagałby atrybutów "key"
type Case = { name: string; mockup: Element; ui: ReactElement }

const matchesElement = ({ mockup, ui }: Case) => {
  const [element] = rendered(ui)

  expect(element?.tagName).toBe(mockup.tagName)
  expect(classes(element as Element)).toEqual(classes(mockup))
}

describe('buttons match the mockups', () => {
  it.each<Case>([
    {
      name: 'primary submit',
      mockup: find(login, 'button', 'Login'),
      ui: (
        <Button type="submit" className="w-full">
          Login
        </Button>
      ),
    },
    {
      name: 'primary link',
      mockup: find(cart, 'a', 'PROCEED TO CHECKOUT'),
      ui: (
        <ButtonLink to="/checkout" className="mt-4 w-full tracking-wide">
          PROCEED TO CHECKOUT
        </ButtonLink>
      ),
    },
    {
      name: 'outline',
      mockup: find(login, 'button', 'Guest User'),
      ui: (
        <Button variant="outline" className="mt-3 w-full">
          Guest User
        </Button>
      ),
    },
    {
      name: 'outline in the filters',
      mockup: find(productsEmpty, 'button', 'Reset'),
      ui: (
        <Button variant="outline" className="flex-1">
          Reset
        </Button>
      ),
    },
    {
      name: 'link button',
      mockup: find(cart, 'button', 'Remove'),
      ui: (
        <Button variant="link" className="mt-2 text-sm">
          Remove
        </Button>
      ),
    },
    {
      name: 'link',
      mockup: find(login, 'a', 'Register'),
      ui: (
        <ButtonLink variant="link" to="/register">
          Register
        </ButtonLink>
      ),
    },
  ])('$name', matchesElement)
})

describe('containers match the mockups', () => {
  it.each<Case>([
    {
      name: 'totals card',
      mockup: find(cart, 'div.shadow-card'),
      ui: <Card className="p-6" />,
    },
    {
      name: 'login card',
      mockup: find(login, 'div.shadow-card'),
      ui: <Card className="w-full max-w-md p-8" />,
    },
    {
      name: 'page container',
      mockup: find(cart, 'main > div'),
      ui: <PageContainer className="pt-8" />,
    },
    {
      name: 'page section',
      mockup: find(about, 'main > section'),
      ui: <PageContainer as="section" className="py-16" />,
    },
  ])('$name', matchesElement)

  it('card of the auth layout', () => {
    const [main] = rendered(<AuthLayout />)

    expect(classes(main?.firstElementChild as Element)).toEqual(
      classes(find(login, 'div.shadow-card'))
    )
  })
})

describe('section title matches the mockups', () => {
  it.each<Case>([
    {
      name: 'h1 of the cart',
      mockup: find(cart, 'h1'),
      ui: <SectionTitle title="Shopping Cart" />,
    },
    {
      name: 'h2 on the home page',
      mockup: find(home, 'h2', 'Featured Products'),
      ui: <SectionTitle title="Featured Products" headingAs="h2" />,
    },
  ])('$name', ({ mockup, ui }) => {
    const elements = rendered(ui)

    expect(elements.map(shape)).toEqual([mockup, mockup.nextElementSibling as Element].map(shape))
    expect(elements[0]).toHaveTextContent(mockup.textContent as string)
  })
})

describe('empty state matches the mockup', () => {
  it('has the structure and classes of the empty cart', () => {
    const [element] = rendered(
      <EmptyState
        icon={<svg />}
        title="Your Cart Is Empty"
        text="Looks like you haven't added anything to your cart yet."
        action={
          <ButtonLink to="/products" className="mt-6">
            Browse Products
          </ButtonLink>
        }
      />
    )

    expect(shape(element as Element)).toEqual(shape(find(cartEmpty, 'main > div')))
  })
})
