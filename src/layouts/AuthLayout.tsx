import { Outlet } from 'react-router'
import Card from '../components/ui/Card'

// Kolor tekstu jest ustawiony jawnie, żeby nie przejął go motyw daisyUI (makieta ma czarny).
// Ciemne tło w trybie ciemnym to uzgodnione odstępstwo od makiet (SPEC.md, Q5).
const AuthLayout = () => (
  <main className="flex min-h-[100dvh] items-center justify-center bg-primary p-4 font-sans text-black dark:bg-tertiary dark:text-primary">
    <Card className="w-full max-w-md p-8">
      <Outlet />
    </Card>
  </main>
)

export default AuthLayout
