// Zastępczy prostokąt w czasie ładowania; rozmiar ustawia miejsce użycia
const Skeleton = ({ className }: { className: string }) => (
  <div
    aria-hidden="true"
    className={`shimmer rounded-lg bg-surface/15 dark:bg-surface/20 ${className}`}
  />
)

export default Skeleton
