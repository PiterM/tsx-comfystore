import type { Product } from '../../api/types'
import ProductCard from './ProductCard'

// Liczba kolumn na szerokim ekranie. Pełne nazwy klas, bo Tailwind nie widzi składanych.
const WIDE_COLUMNS = {
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
}

type ProductGridProps = {
  products: Product[]
  columns?: keyof typeof WIDE_COLUMNS
  // Odstępy i kontener zależą od strony
  className?: string
}

const ProductGrid = ({ products, columns = 3, className = '' }: ProductGridProps) => (
  <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${WIDE_COLUMNS[columns]} ${className}`}>
    {products.map((product) => (
      <ProductCard key={product.id} product={product} />
    ))}
  </div>
)

export default ProductGrid
