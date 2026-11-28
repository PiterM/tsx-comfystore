import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from './router'

const leaves = (tree: RouteObject[]): RouteObject[] =>
  tree.flatMap((route) => (route.children ? leaves(route.children) : [route]))

describe('routes', () => {
  it('download the code of every page only when it is visited', () => {
    // "*" i "logout" nie mają strony
    const pages = leaves(routes).filter((route) => route.path !== '*' && route.path !== 'logout')

    // Lista, kategoria i produkt to jedna trasa
    expect(pages).toHaveLength(8)
    for (const page of pages) {
      expect(page.Component).toBeUndefined()
      expect(page.lazy).toBeTypeOf('function')
    }
  })
})
