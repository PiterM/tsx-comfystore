import PageContainer from '../ui/PageContainer'
import Skeleton from '../ui/Skeleton'

// Pierwsze ładowanie, zanim loader strony odda dane
const PageSkeleton = () => (
  <PageContainer role="status" className="py-8">
    <span className="sr-only">Loading…</span>
    <Skeleton className="h-8 w-48" />
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-64" />
      ))}
    </div>
  </PageContainer>
)

export default PageSkeleton
