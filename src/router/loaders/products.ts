import type { LoaderFunctionArgs } from 'react-router'
import { productsListQuery } from '../../queries/products'
import { parseProductFilters } from '../../utils/productFilters'
import { appContext } from '../context'

export const productsLoader = async ({ context, request }: LoaderFunctionArgs) => {
  const { queryClient } = context.get(appContext)
  const filters = parseProductFilters(new URL(request.url).searchParams)
  const products = await queryClient.query(productsListQuery(filters))

  // Dopiero odpowiedź mówi, jakie firmy i kategorie istnieją
  const { companies, categories } = products.meta
  const company = companies.includes(filters.company) ? filters.company : 'all'
  const category = categories.includes(filters.category) ? filters.category : 'all'
  if (company === filters.company && category === filters.category) return { filters, products }

  const corrected = { ...filters, company, category }
  return { filters: corrected, products: await queryClient.query(productsListQuery(corrected)) }
}
