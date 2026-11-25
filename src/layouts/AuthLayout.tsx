import { Outlet } from 'react-router'

// Kolor tekstu jest ustawiony jawnie, żeby nie przejął go motyw daisyUI (makieta ma czarny).
// Ciemne tło w trybie ciemnym to uzgodnione odstępstwo od makiet (SPEC.md, Q5).
const AuthLayout = () => (
  <main className="bg-primary dark:bg-tertiary dark:text-primary flex min-h-[100dvh] items-center justify-center p-4 font-sans text-black">
    <div className="border-surface/15 shadow-card dark:border-surface/20 dark:bg-accent w-full max-w-md rounded-lg border bg-white p-8">
      <Outlet />
    </div>
  </main>
)

export default AuthLayout
