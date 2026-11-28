import { data, redirect } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { productsListQuery } from '../../queries/products'
import { parseProductFilters } from '../../utils/productFilters'
import type { ProductFilters } from '../../utils/productFilters'
import { productsPath } from '../../utils/productsPath'
import { appContext } from '../context'

// Kategoria jest w ścieżce ("/products/Sofas"), pozostałe filtry w parametrach adresu
export const productsLoader = async ({ context, request, params }: LoaderFunctionArgs) => {
  const { queryClient } = context.get(appContext)
  const load = (filters: ProductFilters) => queryClient.query(productsListQuery(filters))
  const url = new URL(request.url)

  // Parametr "category" wysyła formularz filtrów (GET) i mają go stare linki: przenosimy
  // kategorię do ścieżki, zachowując resztę
  const asked = url.searchParams.get('category')
  if (asked !== null) {
    url.searchParams.delete('category')
    throw redirect(`${productsPath(asked.trim() || 'all')}${url.search}`)
  }
  if (params.productOrCategory === 'all') throw redirect(`${productsPath('all')}${url.search}`)

  const category = params.productOrCategory ?? 'all'
  let filters = { ...parseProductFilters(url.searchParams), category }
  let products = await load(filters)

  // Dopiero odpowiedź mówi, jakie firmy i kategorie istnieją. Nieznana kategoria to nieistniejąca
  // strona, a nieznana firma tylko błędny filtr.
  const { companies, categories } = products.meta
  if (!categories.includes(category)) throw data(null, { status: 404, statusText: 'Not Found' })
  if (!companies.includes(filters.company)) {
    filters = { ...filters, company: 'all' }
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
