import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useNavigation, useRevalidator } from 'react-router'
import PendingBar from '../components/layout/PendingBar'
import { useAppSelector } from '../store/hooks'
import { selectTheme } from '../store/userSlice'

// Nazwy motywów daisyUI; te same ustawia skrypt w index.html przed pierwszym wyświetleniem
const DAISY_THEMES = { light: 'winter', dark: 'dracula' }

const RootLayout = () => {
  const theme = useAppSelector(selectTheme)
  const navigation = useNavigation()
  // "Try again" ponawia loadery bez nawigacji, więc trzeba śledzić także to
  const revalidator = useRevalidator()
  const isPending = navigation.state !== 'idle' || revalidator.state !== 'idle'

  // Atrybut jest na <html>, poza drzewem Reacta. Tu, bo obejmuje też strony logowania.
  useEffect(() => {
    document.documentElement.dataset.theme = DAISY_THEMES[theme]
  }, [theme])

  return (
    <>
      {isPending && <PendingBar />}
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

export default RootLayout
