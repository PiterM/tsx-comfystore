import { useRouteError } from 'react-router'
import ErrorView from './ErrorView'
import { getErrorKind } from './getErrorKind'

// Strona produktu: 404 dotyczy produktu, a nie adresu
const ProductError = () => {
  const kind = getErrorKind(useRouteError())

  return <ErrorView kind={kind === 'not-found' ? 'product-not-found' : kind} />
}

export default ProductError
