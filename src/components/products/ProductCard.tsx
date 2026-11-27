import { Link } from 'react-router'
import type { Product } from '../../api/types'
import { formatPrice } from '../../utils/formatPrice'
import { CARD_SURFACE } from '../ui/cardClasses'
import TagHole from '../ui/TagHole'
import { TAG_PANEL, TAG_PANEL_TEXT } from '../ui/tagMark'

type ProductCardProps = {
  product: Product
}

const ProductCard = ({ product: { id, attributes } }: ProductCardProps) => (
  <Link
    to={`/products/${id}`}
    className={`group animate-entry flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-lg ${CARD_SURFACE}`}
  >
    <img
      src={attributes.image}
      alt={attributes.title}
      loading="lazy"
      className="h-48 w-full shrink-0 object-cover"
    />
    <div className={`relative flex-1 p-4 ${TAG_PANEL}`}>
      <TagHole />
      <h3
        className={`pr-6 font-display leading-snug font-bold wrap-break-word text-tertiary dark:text-primary ${TAG_PANEL_TEXT}`}
      >
        {attributes.title}
      </h3>
      <p className={`mt-1 font-sans text-sm wrap-break-word text-surface ${TAG_PANEL_TEXT}`}>
        {attributes.company}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className={`font-sans font-bold text-tertiary dark:text-primary ${TAG_PANEL_TEXT}`}>
          {formatPrice(attributes.price)}
        </p>
        {/* Kropki tylko pokazują próbki; czytnik ekranu dostaje ich liczbę */}
        <span className="flex gap-1">
          {attributes.colors.map((color) => (
            <span
              key={color}
              aria-hidden="true"
              className="h-3 w-3 rounded-full ring-1 ring-surface/60"
              style={{ backgroundColor: color }}
            />
          ))}
          <span className="sr-only">
            {attributes.colors.length === 1 ? '1 color' : `${attributes.colors.length} colors`}
          </span>
        </span>
      </div>
    </div>
  </Link>
)

export default ProductCard
