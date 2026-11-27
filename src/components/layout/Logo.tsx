import { Link } from 'react-router'
import { TAG_HOVER } from '../ui/tagMark'

const Logo = () => (
  <Link
    to="/"
    aria-label="ComfyStore home"
    className={`shrink-0 px-1.5 py-1 font-display text-xl font-extrabold tracking-tight text-accent dark:text-primary ${TAG_HOVER}`}
  >
    ComfyStore
  </Link>
)

export default Logo
