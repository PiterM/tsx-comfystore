import { Link } from 'react-router'
import type { LinkProps } from 'react-router'
import { buttonClassName } from './buttonClasses'
import type { ButtonVariant } from './buttonClasses'

type ButtonLinkProps = LinkProps & {
  variant?: ButtonVariant
}

const ButtonLink = ({ variant = 'primary', className, ...props }: ButtonLinkProps) => (
  <Link className={buttonClassName(variant, className)} {...props} />
)

export default ButtonLink
