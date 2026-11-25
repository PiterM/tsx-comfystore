import { Outlet } from 'react-router'
import Header from '../components/layout/Header'

// Klasy z <body> w makietach
const MainLayout = () => (
  <div className="min-h-[100dvh] bg-primary font-sans text-tertiary transition-colors dark:bg-tertiary dark:text-primary">
    <Header />
    <main>
      <Outlet />
    </main>
  </div>
)

export default MainLayout
