import { Link } from 'react-router'
import type { Product } from '../../api/types'
import { formatPrice } from '../../utils/formatPrice'
import { CARD_SURFACE } from '../ui/cardClasses'

type ProductListItemProps = {
  product: Product
}

const ProductListItem = ({ product: { id, attributes } }: ProductListItemProps) => (
  <Link
    to={`/products/${id}`}
    className={`animate-entry flex flex-col gap-4 p-4 transition-all duration-200 hover:shadow-lg sm:flex-row sm:items-center ${CARD_SURFACE}`}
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
      <p className="font-sans text-sm wrap-break-word text-surface">{attributes.company}</p>
    </div>
    <p className="font-sans text-lg font-semibold text-secondary sm:text-right">
      {formatPrice(attributes.price)}
    </p>
  </Link>
)

export default ProductListItem
