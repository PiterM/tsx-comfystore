import { describe, expect, it } from 'vitest'
import { getPagination } from '../pagination'

describe('getPagination', () => {
  it.each([0, 1, -3, 2.5, NaN])('is hidden when the page count is %j', (pageCount) => {
    expect(getPagination(1, pageCount)).toBeNull()
  })

  it('shows all pages up to three', () => {
    expect(getPagination(1, 2)?.items).toEqual([1, 2])
    expect(getPagination(2, 3)?.items).toEqual([1, 2, 3])
  })

  it.each([
    [1, [1, 'ellipsis', 140]],
    [2, [1, 2, 'ellipsis', 140]],
    [3, [1, 'ellipsis', 3, 'ellipsis', 140]],
    [139, [1, 'ellipsis', 139, 140]],
    [140, [1, 'ellipsis', 140]],
  ])('shows first, current and last for page %i of 140', (page, items) => {
    expect(getPagination(page, 140)?.items).toEqual(items)
  })

  it('has no previous page on the first page and no next page on the last', () => {
    expect(getPagination(1, 3)).toMatchObject({ previousPage: null, nextPage: 2 })
    expect(getPagination(3, 3)).toMatchObject({ previousPage: 2, nextPage: null })
  })

  it.each([
    [0, 1],
    [-5, 1],
    [NaN, 1],
    [1.5, 1],
    [999, 10],
  ])('corrects the current page %j to %i', (page, expected) => {
    expect(getPagination(page, 10)?.currentPage).toBe(expected)
  })
})
