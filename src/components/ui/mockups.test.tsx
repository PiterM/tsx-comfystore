import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import about from '../../../.docs/ui/html_mockup/about.html?raw'
import cartEmpty from '../../../.docs/ui/html_mockup/cart-empty.html?raw'
import cart from '../../../.docs/ui/html_mockup/cart.html?raw'
import checkout from '../../../.docs/ui/html_mockup/checkout.html?raw'
import home from '../../../.docs/ui/html_mockup/index.html?raw'
import login from '../../../.docs/ui/html_mockup/login.html?raw'
import productsEmpty from '../../../.docs/ui/html_mockup/products-empty.html?raw'
import detail from '../../../.docs/ui/html_mockup/product-detail.html?raw'
import AuthLayout from '../../layouts/AuthLayout'
import { renderWithProviders } from '../../test/renderWithProviders'
import Button from './Button'
import ButtonLink from './ButtonLink'
import Card from './Card'
import EmptyState from './EmptyState'
import FormCheckbox from './FormCheckbox'
import FormInput from './FormInput'
import FormRange from './FormRange'
import FormSelect from './FormSelect'
import PageContainer from './PageContainer'
import SectionTitle from './SectionTitle'

// Klasy komponentów mają być takie same jak w makietach (zadania 3.1 i 3.2)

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

// Zamierzone różnice względem klas z makiet (Tailwind v3 -> v4, SPEC.md 3.3)
const RENAMED: Record<string, string> = {
  'focus:outline-none': 'focus:outline-hidden',
  rounded: 'rounded-sm',
}

// Tła, które w makietach wynikają z domyślnych stylów przeglądarki, a nie z klas
const BACKGROUND: Record<string, string> = {
  'input[type=text]': 'bg-white',
  'input[type=email]': 'bg-white',
  select: 'bg-[#efefef]',
}

const ported = (element: Element): Shape => {
  const original = shape(element)
  const port = ({ tag, classes: names = [], children }: Shape, node: Element): Shape => {
    if (tag === 'svg') return { tag }
    const background = Object.entries(BACKGROUND).find(([selector]) => node.matches(selector))
    return {
      tag,
      classes: names
        .map((name) => RENAMED[name] ?? name)
        // Na koszyku przegrywa z "py-2", więc makieta go nie pokazuje
        .filter((name) => name !== 'py-1.5')
        .concat(background ? [background[1]] : [])
        .sort(),
      children: children?.map((child, index) => port(child, node.children[index] as Element)),
    }
  }
  return port(original, element)
}

// Opcje w makiecie są tylko przykładowe, więc liczy się ich liczba
const optionsLike = (html: string, label: string) =>
  Array.from(field(html, label).querySelectorAll('option'), (option, index) => (
    <option key={index}>{option.textContent}</option>
  ))

// Pole w makiecie to blok z etykietą i kontrolką
const field = (html: string, label: string) => find(html, 'label', label).parentElement as Element

type FieldCase = { name: string; mockup: () => Shape; ui: ReactElement }

describe('form controls match the mockups', () => {
  it.each<FieldCase>([
    {
      name: 'login email',
      mockup: () => ported(field(login, 'Email')),
      ui: <FormInput label="Email" name="email" type="email" className="mb-4" />,
    },
    {
      name: 'checkout name',
      mockup: () => ported(field(checkout, 'First Name')),
      ui: <FormInput label="First Name" name="name" />,
    },
    {
      name: 'company select',
      mockup: () => ported(field(productsEmpty, 'Select Company')),
      ui: (
        <FormSelect label="Select Company" name="company">
          {optionsLike(productsEmpty, 'Select Company')}
        </FormSelect>
      ),
    },
    {
      name: 'detail amount',
      mockup: () => ported(field(detail, 'Amount')),
      ui: (
        <FormSelect label="Amount" name="amount" className="mt-6 max-w-[160px]">
          {optionsLike(detail, 'Amount')}
        </FormSelect>
      ),
    },
    {
      name: 'cart amount without the Remove button',
      mockup: () => {
        const { children = [], ...wrapper } = ported(field(cart, 'Amount'))
        // Przycisk "Remove" i szerokość bloku należą do wiersza koszyka
        return { ...wrapper, classes: [], children: children.slice(0, 2) }
      },
      ui: (
        <FormSelect label="Amount" name="amount" compact>
          {optionsLike(cart, 'Amount')}
        </FormSelect>
      ),
    },
    {
      name: 'free shipping',
      mockup: () => ported(field(productsEmpty, 'Free Shipping')),
      ui: <FormCheckbox label="Free Shipping" name="shipping" />,
    },
    {
      name: 'price range',
      mockup: () => {
        const block = find(productsEmpty, 'input[type=range]').parentElement as Element
        const result = ported(block)
        // W makiecie napis nad suwakiem to <span>; tu <label>, żeby opisywał suwak
        const heading = result.children?.[0]?.children?.[0] as Shape
        heading.tag = 'label'
        return result
      },
      ui: (
        <FormRange
          label="Select Price"
          name="price"
          min={0}
          max={1000}
          defaultValue={1000}
          formatValue={String}
          className="lg:col-span-2"
        />
      ),
    },
  ])('$name', ({ mockup, ui }) => {
    const [element] = rendered(ui)

    expect(shape(element as Element)).toEqual(mockup())
  })
})
