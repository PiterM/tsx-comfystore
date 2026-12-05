import { describe, expect, it } from 'vitest'
import { parseProductFilters } from '../productFilters'

const defaults = {
  search: '',
  company: 'all',
  category: 'all',
  order: 'a-z',
  price: 100000,
  shipping: false,
  page: 1,
}

const parse = (query: string) => parseProductFilters(new URLSearchParams(query))

describe('parseProductFilters', () => {
  it('returns the defaults without parameters', () => {
    expect(parse('')).toEqual(defaults)
  })

  it('reads every parameter', () => {
    const query =
      'search=sofa&company=Luxora&category=Sofas&order=high&price=50000&shipping=on&page=2'

    expect(parse(query)).toEqual({
      search: 'sofa',
      company: 'Luxora',
      category: 'Sofas',
      order: 'high',
      price: 50000,
      shipping: true,
      page: 2,
    })
  })

  it('trims text and treats blank values as defaults', () => {
    expect(parse('search=%20bed%20').search).toBe('bed')
    expect(parse('search=%20&company=&category=%20')).toEqual(defaults)
  })

  it.each(['order=hight', 'order=', 'shipping=true', 'shipping=off'])(
    'falls back to the default for %s',
    (query) => {
      expect(parse(query)).toEqual(defaults)
    }
  )

  it.each(['', 'abc', '-1', '12.5', '1e3', '100001'])('rejects the price %j', (price) => {
    expect(parse(`price=${price}`).price).toBe(100000)
  })

  it('accepts the lowest price', () => {
    expect(parse('price=0').price).toBe(0)
  })

  it.each([
    ['12345', 12300],
    ['99999', 99900],
    ['99', 0],
  ])('rounds the price %s down to whole dollars, like the slider', (price, expected) => {
    expect(parse(`price=${price}`).price).toBe(expected)
  })

  it.each(['', 'abc', '0', '-2', '1.5', '9007199254740993'])('rejects the page %j', (page) => {
    expect(parse(`page=${page}`).page).toBe(1)
  })
})
