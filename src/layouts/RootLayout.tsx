import { useEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { useAppSelector } from '../store/hooks'
import { selectTheme } from '../store/userSlice'

// Nazwy motywów daisyUI; te same ustawia skrypt w index.html przed pierwszym wyświetleniem
const DAISY_THEMES = { light: 'winter', dark: 'dracula' }

const RootLayout = () => {
  const theme = useAppSelector(selectTheme)

  // Atrybut jest na <html>, poza drzewem Reacta. Tu, bo obejmuje też strony logowania.
  useEffect(() => {
    document.documentElement.dataset.theme = DAISY_THEMES[theme]
  }, [theme])

  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

export default RootLayout
