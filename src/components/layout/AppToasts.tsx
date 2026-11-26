import { useEffect } from 'react'
import { ToastContainer } from 'react-toastify'
import { useAppSelector } from '../../store/hooks'
import { selectTheme } from '../../store/userSlice'
import { setToastsReady } from '../../utils/toastsReady'

const AppToasts = () => {
  const theme = useAppSelector(selectTheme)

  useEffect(() => {
    // Z opóźnieniem: dopiero po podwójnym montowaniu StrictMode kontener jest tym właściwym
    const timer = setTimeout(() => setToastsReady(true), 0)
    return () => {
      clearTimeout(timer)
      setToastsReady(false)
    }
  }, [])

  return (
    <ToastContainer position="top-right" autoClose={3000} theme={theme} style={{ zIndex: 500 }} />
  )
}

export default AppToasts
