import { Outlet, ScrollRestoration } from 'react-router'

const RootLayout = () => (
  <>
    <Outlet />
    <ScrollRestoration />
  </>
)

export default RootLayout
