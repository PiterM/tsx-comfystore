// Cienki pasek postępu nad stroną. Jest "fixed", więc nie przesuwa treści.
const PendingBar = () => (
  <div
    role="progressbar"
    aria-label="Loading page"
    className="pending-bar pointer-events-none fixed inset-x-0 top-0 z-200 h-0.5 overflow-hidden"
  >
    <div className="h-full w-1/3 bg-rack dark:bg-secondary" />
  </div>
)

export default PendingBar
