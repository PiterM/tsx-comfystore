import { useParams } from 'react-router'
import { isProductAddress } from '../router/isProductAddress'
import ProductDetail from './ProductDetail'
import Products from './Products'

// Lista i strona produktu pod wspólną trasą. Lista zostaje tym samym komponentem przy zmianie
// kategorii, więc nie gubi fokusu po wysłaniu filtrów.
const ProductsSection = () => {
  const { productOrCategory } = useParams()
  return isProductAddress(productOrCategory) ? <ProductDetail /> : <Products />
}

export default ProductsSection
