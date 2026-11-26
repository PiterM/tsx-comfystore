import type { ComponentProps } from 'react'
import { buttonClassName } from './buttonClasses'
import type { ButtonVariant } from './buttonClasses'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
}

const Button = ({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={buttonClassName(variant, className)} {...props} />
)

export default Button
