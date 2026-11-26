import type { ComponentProps } from 'react'

// Tło, ramka i cień kart z makiet; odstępy wewnętrzne zależą od miejsca użycia
const Card = ({ className = '', ...props }: ComponentProps<'div'>) => (
  <div
    className={`rounded-lg border border-surface/15 bg-white shadow-card dark:border-surface/20 dark:bg-accent ${className}`}
    {...props}
  />
)

export default Card
