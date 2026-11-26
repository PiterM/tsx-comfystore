import { ToastContainer } from 'react-toastify'
import { useAppSelector } from '../../store/hooks'
import { selectTheme } from '../../store/userSlice'

const AppToasts = () => {
  const theme = useAppSelector(selectTheme)

  return (
    <ToastContainer position="top-right" autoClose={3000} theme={theme} style={{ zIndex: 500 }} />
  )
}

export default AppToasts
