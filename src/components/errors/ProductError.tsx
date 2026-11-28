import { useParams, useRouteError } from 'react-router'
import { isProductAddress } from '../../router/isProductAddress'
import ErrorView from './ErrorView'
import { getErrorKind } from './getErrorKind'

// Błędy trasy produktów: 404 pod numerem dotyczy produktu, a pod nazwą kategorii adresu
const ProductError = () => {
  const { productOrCategory } = useParams()
  const kind = getErrorKind(useRouteError())
  const isMissingProduct = kind === 'not-found' && isProductAddress(productOrCategory)

  return <ErrorView kind={isMissingProduct ? 'product-not-found' : kind} />
}

export default ProductError
