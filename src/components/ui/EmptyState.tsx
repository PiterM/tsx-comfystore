import type { ReactNode } from 'react'
import PageContainer from './PageContainer'

type EmptyStateProps = {
  icon: ReactNode
  title: string
  text: string
  action: ReactNode
  // Gdy to jedyna treść strony, tytuł powinien być jej nagłówkiem h1
  headingAs?: 'h1' | 'h2'
}

// Układ i klasy z cart-empty.html
const EmptyState = ({ icon, title, text, action, headingAs: Heading = 'h2' }: EmptyStateProps) => (
  <PageContainer className="flex flex-col items-center py-20 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/10 text-surface">
      {icon}
    </div>
    <Heading className="mt-6 font-display text-2xl font-bold text-tertiary dark:text-primary">
      {title}
    </Heading>
    <p className="mt-2 max-w-sm font-sans text-surface dark:text-primary/70">{text}</p>
    {action}
  </PageContainer>
)

export default EmptyState
