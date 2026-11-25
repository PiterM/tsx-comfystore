import type { IconProps } from './types'

const SunIcon = ({ className }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    data-icon="sun"
  >
    <path d="M12 17a5 5 0 100-10 5 5 0 000 10zm0-13a1 1 0 01-1-1V2a1 1 0 012 0v1a1 1 0 01-1 1zm0 18a1 1 0 01-1-1v-1a1 1 0 012 0v1a1 1 0 01-1 1zM4.22 5.64a1 1 0 01-.7-1.71l.7-.7a1 1 0 111.42 1.41l-.71.71a1 1 0 01-.71.29zm15.56 15.56a1 1 0 01-.7-.29l-.71-.71a1 1 0 111.41-1.41l.71.7a1 1 0 01-.71 1.71zM3 13H2a1 1 0 010-2h1a1 1 0 010 2zm19 0h-1a1 1 0 010-2h1a1 1 0 010 2zM4.22 18.36a1 1 0 01-.71-1.71l.71-.7a1 1 0 011.41 1.41l-.7.71a1 1 0 01-.71.29zM18.36 5.64a1 1 0 01-.71-.29 1 1 0 010-1.41l.71-.71a1 1 0 111.41 1.41l-.7.71a1 1 0 01-.71.29z" />
  </svg>
)

export default SunIcon
