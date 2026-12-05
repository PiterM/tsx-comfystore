import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '../router'

const leaves = (tree: RouteObject[]): RouteObject[] =>
  tree.flatMap((route) => (route.children ? leaves(route.children) : [route]))

describe('routes', () => {
  it('download the code of every page only when it is visited', () => {
    // "logout" nie ma strony
    const pages = leaves(routes).filter((route) => route.path !== 'logout')

    // Lista, kategoria i produkt to jedna trasa; do stron należy też "*" (NotFound)
    expect(pages).toHaveLength(9)
    for (const page of pages) {
      expect(page.Component).toBeUndefined()
      expect(page.lazy).toBeTypeOf('function')
    }
  })
})
