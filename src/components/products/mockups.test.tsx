import { describe, expect, it } from 'vitest'
import home from '../../../.docs/ui/html_mockup/index.html?raw'
import { sofa } from '../../test/fixtures/products'
import { classes, find, shape } from '../../test/mockup'
import type { Shape } from '../../test/mockup'
import { renderWithProviders } from '../../test/renderWithProviders'
import ProductGrid from './ProductGrid'

// Kryterium zadania 4.1: karta i siatka mają klasy z makiet

const mockupCard = find(home, 'a.animate-entry')

// Zamierzone różnice względem makiety
const ported = (): Shape => {
  const card = shape(mockupCard)
  // W Tailwind v3 animacja wejścia trzyma "transform", więc makieta nie unosi karty (SPEC.md 3.3)
  card.classes = card.classes?.filter((name) => name !== 'hover:-translate-y-0.5')
  // Bardzo długie słowo w tytule ma się zawinąć, a nie zostać obcięte
  const title = card.children?.[1]?.children?.[0] as Shape
  title.classes = [...(title.classes ?? []), 'wrap-break-word'].sort()
  return card
}

const renderGrid = (className?: string) => {
  const { container } = renderWithProviders(<ProductGrid products={[sofa]} className={className} />)
  return container.firstElementChild as Element
}

describe('product grid matches the mockup', () => {
  it('has the card structure and classes of the home page', () => {
    expect(shape(renderGrid().firstElementChild as Element)).toEqual(ported())
  })

  it('has the grid classes of the home page', () => {
    expect(classes(renderGrid('mt-8'))).toEqual(classes(mockupCard.parentElement as Element))
  })
})
