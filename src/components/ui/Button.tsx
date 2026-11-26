import type { ComponentProps } from 'react'
import { BUTTON_CLASSES } from './buttonClasses'

const Button = ({ className = '', type = 'button', ...props }: ComponentProps<'button'>) => (
  <button type={type} className={`${BUTTON_CLASSES} ${className}`} {...props} />
)

export default Button
