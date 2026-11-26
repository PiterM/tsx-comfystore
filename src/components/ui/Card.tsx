import type { ComponentProps } from 'react'
import { CARD_SURFACE } from './cardClasses'

// Odstępy wewnętrzne zależą od miejsca użycia
const Card = ({ className = '', ...props }: ComponentProps<'div'>) => (
  <div className={`${CARD_SURFACE} ${className}`} {...props} />
)

export default Card
