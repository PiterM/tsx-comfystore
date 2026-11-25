import { Outlet } from 'react-router'

// Kolor tekstu jest ustawiony jawnie, żeby nie przejął go motyw daisyUI (makieta ma czarny).
// Ciemne tło w trybie ciemnym to uzgodnione odstępstwo od makiet (SPEC.md, Q5).
const AuthLayout = () => (
  <main className="flex min-h-[100dvh] items-center justify-center bg-primary p-4 font-sans text-black dark:bg-tertiary dark:text-primary">
    <div className="w-full max-w-md rounded-lg border border-surface/15 bg-white p-8 shadow-card dark:border-surface/20 dark:bg-accent">
      <Outlet />
    </div>
  </main>
)

export default AuthLayout
