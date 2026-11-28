import { data } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { isProductAddress } from '../isProductAddress'
import { productDetailLoader } from './productDetail'
import { productsLoader } from './products'

// Jedna trasa obsługuje listę, kategorię i produkt, bo ich adresy mają ten sam kształt
export const productsSectionLoader = (args: LoaderFunctionArgs) => {
  const { productOrCategory, colorId } = args.params
  if (isProductAddress(productOrCategory)) return productDetailLoader(args)
  // Drugi człon to numer koloru, więc po nazwie kategorii nic nie może stać
  if (colorId !== undefined) throw data(null, { status: 404, statusText: 'Not Found' })
  return productsLoader(args)
}
