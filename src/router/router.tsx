import { createBrowserRouter, data, redirect } from 'react-router'
import type { RouteObject } from 'react-router'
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

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    children: [
      {
        Component: MainLayout,
        children: [
          { index: true, Component: Home },
          { path: 'about', Component: About },
          { path: 'products', Component: Products },
          { path: 'products/:productId', Component: ProductDetail },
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
