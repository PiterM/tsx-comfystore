import type { ComponentProps } from 'react'

type PageContainerProps = ComponentProps<'div'> & {
  as?: 'div' | 'section'
}

// Wspólna szerokość i marginesy boczne treści stron
const PageContainer = ({ as: Element = 'div', className = '', ...props }: PageContainerProps) => (
  <Element className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`} {...props} />
)

export default PageContainer
