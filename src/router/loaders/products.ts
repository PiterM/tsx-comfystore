import type { LoaderFunctionArgs } from 'react-router'
import { productsListQuery } from '../../queries/products'
import { parseProductFilters } from '../../utils/productFilters'
import type { ProductFilters } from '../../utils/productFilters'
import { appContext } from '../context'

export const productsLoader = async ({ context, request }: LoaderFunctionArgs) => {
  const { queryClient } = context.get(appContext)
  const load = (filters: ProductFilters) => queryClient.query(productsListQuery(filters))

  let filters = parseProductFilters(new URL(request.url).searchParams)
  let products = await load(filters)

  // Dopiero odpowiedź mówi, jakie firmy i kategorie istnieją
  const { companies, categories } = products.meta
  const company = companies.includes(filters.company) ? filters.company : 'all'
  const category = categories.includes(filters.category) ? filters.category : 'all'
  if (company !== filters.company || category !== filters.category) {
    filters = { ...filters, company, category }
    products = await load(filters)
  }

  // ...i ile jest stron. Bez wyników nie ma czego poprawiać.
  const { pageCount } = products.meta.pagination
  if (pageCount > 0 && filters.page > pageCount) {
    filters = { ...filters, page: 1 }
    products = await load(filters)
  }

  return { filters, products }
}
