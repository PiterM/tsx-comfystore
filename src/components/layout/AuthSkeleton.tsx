import Skeleton from '../ui/Skeleton'

// Pierwsze wejście na logowanie lub rejestrację, zanim pobierze się kod strony. Kartę daje układ.
const AuthSkeleton = () => (
  <div role="status" className="space-y-4">
    <span className="sr-only">Loading…</span>
    <Skeleton className="mx-auto h-9 w-32" />
    <Skeleton className="h-14" />
    <Skeleton className="h-14" />
    <Skeleton className="h-12" />
  </div>
)

export default AuthSkeleton
