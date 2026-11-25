import { Outlet } from 'react-router'

// Klasy z <body> w makietach
const MainLayout = () => (
  <div className="min-h-[100dvh] bg-primary font-sans text-tertiary transition-colors dark:bg-tertiary dark:text-primary">
    <main>
      <Outlet />
    </main>
  </div>
)

export default MainLayout
