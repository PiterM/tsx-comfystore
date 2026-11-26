import type { Product } from '../../api/types'
import ProductListItem from './ProductListItem'

type ProductListProps = {
  products: Product[]
  // Odstępy i kontener zależą od strony
  className?: string
}

const ProductList = ({ products, className = '' }: ProductListProps) => (
  <div className={`space-y-4 ${className}`}>
    {products.map((product, index) => (
      <ProductListItem key={product.id} product={product} index={index} />
    ))}
  </div>
)

export default ProductList
