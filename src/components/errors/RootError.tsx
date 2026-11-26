import RouteError from './RouteError'

// Ostatnia granica błędu: zastępuje cały układ, więc sama ustawia tło strony
const RootError = () => (
  <main className="min-h-[100dvh] bg-primary font-sans text-tertiary dark:bg-tertiary dark:text-primary">
    <RouteError />
  </main>
)

export default RootError
