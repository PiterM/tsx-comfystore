import { Link } from 'react-router'
import type { Product } from '../../api/types'
import { formatPrice } from '../../utils/formatPrice'
import { CARD_SURFACE } from '../ui/cardClasses'
import { entryDelay } from '../ui/entryDelay'

type ProductCardProps = {
  product: Product
  // Pozycja na liście, od niej zależy opóźnienie animacji
  index: number
}

const ProductCard = ({ product: { id, attributes }, index }: ProductCardProps) => (
  <Link
    to={`/products/${id}`}
    style={entryDelay(index)}
    className={`animate-entry block overflow-hidden transition-all duration-200 hover:shadow-lg ${CARD_SURFACE}`}
  >
    <img
      src={attributes.image}
      alt={attributes.title}
      loading="lazy"
      className="h-48 w-full object-cover"
    />
    <div className="p-4 text-center">
      <h3 className="font-display leading-relaxed font-semibold tracking-[0.125em] wrap-break-word text-tertiary dark:text-primary">
        {attributes.title}
      </h3>
      <p className="mt-1 font-sans font-semibold text-secondary">{formatPrice(attributes.price)}</p>
    </div>
  </Link>
)

export default ProductCard
