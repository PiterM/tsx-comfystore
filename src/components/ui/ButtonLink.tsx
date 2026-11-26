import { Link } from 'react-router'
import type { LinkProps } from 'react-router'
import { BUTTON_CLASSES } from './buttonClasses'

const ButtonLink = ({ className = '', ...props }: LinkProps) => (
  <Link className={`${BUTTON_CLASSES} ${className}`} {...props} />
)

export default ButtonLink
