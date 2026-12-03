import type { ComponentType } from 'react'
import { createBrowserRouter, data, redirect } from 'react-router'
import type { RouteObject } from 'react-router'
import ErrorView from '../components/errors/ErrorView'
import ProductError from '../components/errors/ProductError'
import RootError from '../components/errors/RootError'
import RouteError from '../components/errors/RouteError'
import AuthSkeleton from '../components/layout/AuthSkeleton'
import PageSkeleton from '../components/layout/PageSkeleton'
import AuthLayout from '../layouts/AuthLayout'
import MainLayout from '../layouts/MainLayout'
import RootLayout from '../layouts/RootLayout'
import { addToCartAction } from './actions/addToCart'
import { cartAction } from './actions/cart'
import { checkoutAction } from './actions/checkout'
import { loginAction } from './actions/login'
import { logoutAction } from './actions/logout'
import { registerAction } from './actions/register'
import { createGetContext } from './context'
import type { AppDependencies } from './context'
import { isProductAddress } from './isProductAddress'
import { homeLoader } from './loaders/home'
import { ordersLoader } from './loaders/orders'
import { productsSectionLoader } from './loaders/productsSection'
import { guestOnly, requireAuth } from './middleware/auth'

// Kod strony jest pobierany dopiero przy wejściu na nią. Loadery zostają w głównym pliku,
// więc dane ładują się równolegle z kodem, a nie dopiero po nim.
// "lazy" musi być funkcją: z obiektu router usuwa wczytane pola w tej tablicy, więc drugi router
// zbudowany z niej (np. w testach) dostałby trasy bez komponentów.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RootError,
    // Poza stronami z nagłówkiem nie ma czego pokazać podczas pierwszego ładowania (/logout)
    HydrateFallback: () => null,
    children: [
      {
        Component: MainLayout,
        children: [
          {
            // Trasa bez ścieżki: błąd i szkielet pojawiają się w <main>, a nagłówek zostaje
            ErrorBoundary: RouteError,
            HydrateFallback: PageSkeleton,
            children: [
              { index: true, loader: homeLoader, lazy: page(() => import('../pages/Home')) },
              { path: 'about', lazy: page(() => import('../pages/About')) },
              {
                // Lista ("/products"), kategoria ("/products/Sofas") i produkt ("/products/16/3",
                // gdzie "colorId" to numer koloru od 1) to jedna trasa
                path: 'products/:productOrCategory?/:colorId?',
                loader: productsSectionLoader,
                action: addToCartAction,
                // Ani dodanie do koszyka, ani zmiana koloru w adresie nie zmieniają produktu, więc
                // nie ładujemy go wtedy ponownie. Formularz filtrów (GET) ładuje listę jak zwykle.
                shouldRevalidate: ({
                  currentParams,
                  nextParams,
                  formMethod,
                  defaultShouldRevalidate,
                }) => {
                  const isColorChange =
                    isProductAddress(nextParams.productOrCategory) &&
                    currentParams.productOrCategory === nextParams.productOrCategory &&
                    currentParams.colorId !== nextParams.colorId
                  return formMethod !== 'POST' && !isColorChange && defaultShouldRevalidate
                },
                lazy: page(() => import('../pages/ProductsSection')),
                ErrorBoundary: ProductError,
              },
              { path: 'cart', action: cartAction, lazy: page(() => import('../pages/Cart')) },
              {
                path: 'checkout',
                middleware: [requireAuth],
                action: checkoutAction,
                lazy: page(() => import('../pages/Checkout')),
              },
              {
                path: 'orders',
                middleware: [requireAuth],
                loader: ordersLoader,
                lazy: page(() => import('../pages/Orders')),
              },
              {
                path: '*',
                loader: () => {
                  throw data(null, { status: 404, statusText: 'Not Found' })
                },
                // Loader rzuca 404, więc zwykle widok rysuje granica błędu; komponent pokazuje ten sam
                Component: () => ErrorView({ kind: 'not-found' }),
              },
            ],
          },
        ],
      },
      {
        Component: AuthLayout,
        children: [
          {
            // Trasa bez ścieżki: szkielet pojawia się w karcie układu
            HydrateFallback: AuthSkeleton,
            children: [
              {
                path: 'login',
                middleware: [guestOnly],
                action: loginAction,
                lazy: page(() => import('../pages/Login')),
              },
              {
                path: 'register',
                middleware: [guestOnly],
                action: registerAction,
                lazy: page(() => import('../pages/Register')),
              },
            ],
          },
        ],
      },
      // Wylogowanie to tylko akcja (POST); wejście pod ten adres niczego nie zmienia
      {
        path: 'logout',
        action: logoutAction,
        loader: () => redirect('/'),
        // Bez komponentu router ostrzega w konsoli
        Component: () => null,
      },
    ],
  },
]

export const createAppRouter = (dependencies: AppDependencies) =>
  createBrowserRouter(routes, { getContext: createGetContext(dependencies) })
