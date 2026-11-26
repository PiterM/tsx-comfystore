import { createBrowserRouter, data, redirect } from 'react-router'
import type { RouteObject } from 'react-router'
import ProductError from '../components/errors/ProductError'
import RootError from '../components/errors/RootError'
import RouteError from '../components/errors/RouteError'
import PageSkeleton from '../components/layout/PageSkeleton'
import AuthLayout from '../layouts/AuthLayout'
import MainLayout from '../layouts/MainLayout'
import RootLayout from '../layouts/RootLayout'
import About from '../pages/About'
import Cart from '../pages/Cart'
import Checkout from '../pages/Checkout'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Orders from '../pages/Orders'
import ProductDetail from '../pages/ProductDetail'
import Products from '../pages/Products'
import Register from '../pages/Register'
import { createGetContext } from './context'
import type { AppDependencies } from './context'
import { homeLoader } from './loaders/home'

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
              { index: true, loader: homeLoader, Component: Home },
              { path: 'about', Component: About },
              { path: 'products', Component: Products },
              {
                path: 'products/:productId',
                Component: ProductDetail,
                ErrorBoundary: ProductError,
              },
              { path: 'cart', Component: Cart },
              { path: 'checkout', Component: Checkout },
              { path: 'orders', Component: Orders },
              {
                path: '*',
                loader: () => {
                  throw data(null, { status: 404, statusText: 'Not Found' })
                },
                // Bez komponentu router ostrzega w konsoli
                Component: () => null,
              },
            ],
          },
        ],
      },
      {
        Component: AuthLayout,
        children: [
          { path: 'login', Component: Login },
          { path: 'register', Component: Register },
        ],
      },
      // Wylogowanie to tylko akcja (POST); wejście pod ten adres niczego nie zmienia
      { path: 'logout', loader: () => redirect('/') },
    ],
  },
]

export const createAppRouter = (dependencies: AppDependencies) =>
  createBrowserRouter(routes, { getContext: createGetContext(dependencies) })
