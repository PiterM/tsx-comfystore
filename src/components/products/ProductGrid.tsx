import type { Product } from '../../api/types'
import ProductCard from './ProductCard'

type ProductGridProps = {
  products: Product[]
  // Odstępy i kontener zależą od strony
  className?: string
}

const ProductGrid = ({ products, className = '' }: ProductGridProps) => (
  <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
    {products.map((product, index) => (
      <ProductCard key={product.id} product={product} index={index} />
    ))}
  </div>
)

export default ProductGrid
