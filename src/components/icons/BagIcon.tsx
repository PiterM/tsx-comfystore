import type { IconProps } from './types'

const BagIcon = ({ className }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
    data-icon="bag"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 7h12l1 13H5L6 7zM9 7V5a3 3 0 016 0v2"
    />
  </svg>
)

export default BagIcon
