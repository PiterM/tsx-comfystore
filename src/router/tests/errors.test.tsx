import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { RouteObject } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { installFakeAdapter } from '../../test-utils/fakeAdapter'
import { productsResponse } from '../../test-utils/fixtures/products'
import { routes } from '../router'
import { renderApp, setupAppTests } from '../../test-utils/renderApp'

setupAppTests()

// Prawdziwe drzewo tras z podmienioną jedną trasą, np. z loaderem, który zawodzi
const withRoute = (tree: RouteObject[], path: string, overrides: RouteObject): RouteObject[] =>
  tree.map((route) => {
    if (route.path === path) {
      // Podmieniony komponent zastępuje też ten pobierany na żądanie
      const lazy = overrides.Component ? undefined : route.lazy
      return { ...route, lazy, ...overrides } as RouteObject
    }
    if (!route.children) return route
    return { ...route, children: withRoute(route.children, path, overrides) } as RouteObject
  })

const failing = (path: string, error: unknown) =>
  withRoute(routes, path, {
    loader: () => {
      throw error
    },
  })

// Testy stanów routera podstawiają loader bez danych, więc prawdziwa strona produktów odpada
const withProductsLoader = (loader: () => unknown) =>
  withRoute(routes, 'products/:productOrCategory?/:colorId?', {
    loader,
    Component: () => <h1>Products</h1>,
  })

const Broken = () => {
  throw new Error('secret render details')
}

// Obietnica, którą test rozwiązuje wtedy, kiedy chce
const deferred = () => {
  let finish = () => {}
  const promise = new Promise<null>((done) => {
    finish = () => done(null)
  })
  return { promise, resolve: () => act(async () => finish()) }
}

const heading = (name: string) => screen.findByRole('heading', { level: 1, name })
const inMain = () => within(screen.getByRole('main'))
const progressBar = () => screen.queryByRole('progressbar', { name: 'Loading page' })

const HOME = 'Find a piece for your room'

let api: ReturnType<typeof installFakeAdapter>

beforeEach(() => {
  // Strona główna pobiera produkty
  api = installFakeAdapter()
  api.replyWith({ status: 200, data: productsResponse })
  // React zgłasza przechwycone błędy w konsoli
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  api.restore()
})

describe('unknown address', () => {
  it('shows "Page not found" below the header and leads back home', async () => {
    const { router } = renderApp('/no-such-page')

    await heading('Page not found')
    expect(screen.getByRole('banner')).toBeInTheDocument()

    fireEvent.click(inMain().getByRole('link', { name: 'Back home' }))

    await heading(HOME)
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('failed loading', () => {
  it.each([
    ['an API 5xx', new ApiError('secret server details', 500), 'Something went wrong'],
    ['no response', new ApiError('secret network details', null), 'Cannot reach the server'],
  ])('keeps the header and offers a retry after %s', async (_name, error, title) => {
    renderApp('/products', { tree: failing('products/:productOrCategory?/:colorId?', error) })

    await heading(title)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(inMain().getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('secret')
  })

  it('loads the page again on "Try again", with the button disabled meanwhile', async () => {
    const retry = deferred()
    const loader = vi
      .fn<() => Promise<null> | null>()
      .mockImplementationOnce(() => {
        throw new ApiError('Cannot reach the server', null)
      })
      .mockImplementationOnce(() => retry.promise)
    renderApp('/products', { tree: withProductsLoader(loader) })
    await heading('Cannot reach the server')

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toBeDisabled())
    expect(progressBar()).toBeInTheDocument()

    await retry.resolve()

    await heading('Products')
    expect(loader).toHaveBeenCalledTimes(2)
    expect(progressBar()).not.toBeInTheDocument()
  })

  it('says that a missing product was not found and offers the catalogue', async () => {
    renderApp('/products/999', {
      tree: failing('products/:productOrCategory?/:colorId?', new ApiError('Not Found', 404)),
    })

    await heading('Product not found')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(inMain().getByRole('link', { name: 'Browse Products' })).toHaveAttribute(
      'href',
      '/products'
    )
  })

  it('treats other product errors like those of any page', async () => {
    renderApp('/products/1', {
      tree: failing('products/:productOrCategory?/:colorId?', new ApiError('Oops', 500)),
    })

    await heading('Something went wrong')
  })
})

describe('render errors', () => {
  it('shows a generic error below the header when a page cannot be downloaded', async () => {
    const lazy = () => Promise.reject(new TypeError('secret chunk address'))
    renderApp('/about', { tree: withRoute(routes, 'about', { lazy }) })

    await heading('Unexpected error')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('secret')
  })

  it('shows a generic error below the header, without details', async () => {
    renderApp('/about', { tree: withRoute(routes, 'about', { Component: Broken }) })

    await heading('Unexpected error')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(inMain().getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
    expect(document.body).not.toHaveTextContent('secret')
  })

  it('has a root boundary for pages without the header', async () => {
    const { router } = renderApp('/login', {
      tree: withRoute(routes, 'login', { Component: Broken }),
    })

    await heading('Unexpected error')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('secret')

    fireEvent.click(inMain().getByRole('link', { name: 'Back home' }))

    await heading(HOME)
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('loading states', () => {
  it('shows a skeleton below the header during the first load', async () => {
    const load = deferred()
    renderApp('/products', { tree: withProductsLoader(() => load.promise) })

    expect(inMain().getByRole('status')).toHaveTextContent('Loading')
    expect(screen.getByRole('banner')).toBeInTheDocument()

    await load.resolve()

    await heading('Products')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it.each(['login', 'register'])(
    'shows a skeleton in the card while the %s page is being downloaded',
    async (path) => {
      const load = deferred()
      const lazy = async () => {
        await load.promise
        return { Component: () => <h1>Downloaded</h1> }
      }
      renderApp(`/${path}`, { tree: withRoute(routes, path, { lazy }) })

      expect(inMain().getByRole('status')).toHaveTextContent('Loading')

      await load.resolve()

      await heading('Downloaded')
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    }
  )

  it('shows a progress bar over the old page while the next one loads', async () => {
    const load = deferred()
    const { router } = renderApp('/', { tree: withProductsLoader(() => load.promise) })
    await heading(HOME)
    expect(progressBar()).not.toBeInTheDocument()

    act(() => {
      void router.navigate('/products')
    })

    // Router ogłasza stan "loading" dopiero po chwili
    await waitFor(() => expect(progressBar()).toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1, name: HOME })).toBeInTheDocument()

    await load.resolve()

    await heading('Products')
    expect(progressBar()).not.toBeInTheDocument()
  })
})
