import { Link } from 'react-router'

const Logo = () => (
  <Link
    to="/"
    aria-label="ComfyStore home"
    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent font-display text-xl font-bold text-primary dark:bg-secondary dark:text-accent"
  >
    C
  </Link>
)

export default Logo
