import { Outlet } from 'react-router'

// Klasy z <body> w makietach
const MainLayout = () => (
  <div className="bg-primary text-tertiary dark:bg-tertiary dark:text-primary min-h-[100dvh] font-sans transition-colors">
    <main>
      <Outlet />
    </main>
  </div>
)

export default MainLayout
