import { Link } from 'react-router'
import type { Product } from '../../api/types'
import { formatPrice } from '../../utils/formatPrice'
import { entryDelay } from '../ui/entryDelay'

type ProductListItemProps = {
  product: Product
  // Pozycja na liście, od niej zależy opóźnienie animacji
  index: number
}

const ProductListItem = ({ product: { id, attributes }, index }: ProductListItemProps) => (
  <Link
    to={`/products/${id}`}
    style={entryDelay(index)}
    className="animate-entry flex flex-col gap-4 rounded-lg border border-surface/15 bg-white p-4 shadow-card transition-all duration-200 hover:shadow-lg sm:flex-row sm:items-center dark:border-surface/20 dark:bg-accent"
  >
    <img
      src={attributes.image}
      alt={attributes.title}
      loading="lazy"
      className="h-32 w-full shrink-0 rounded-lg object-cover sm:w-32"
    />
    <div className="min-w-0 flex-1">
      <h3 className="font-display leading-relaxed font-semibold tracking-[0.125em] wrap-break-word text-tertiary dark:text-primary">
        {attributes.title}
      </h3>
      <p className="font-sans text-sm text-surface">{attributes.company}</p>
    </div>
    <p className="font-sans text-lg font-semibold text-secondary sm:text-right">
      {formatPrice(attributes.price)}
    </p>
  </Link>
)

export default ProductListItem
