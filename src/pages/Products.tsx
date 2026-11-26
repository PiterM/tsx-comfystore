import { useLoaderData } from 'react-router'
import ProductFilters from '../components/products/ProductFilters'
import ProductGrid from '../components/products/ProductGrid'
import PageContainer from '../components/ui/PageContainer'
import type { productsLoader } from '../router/loaders/products'
import { formatProductCount } from '../utils/formatProductCount'

const Products = () => {
  const {
    filters,
    products: { data, meta },
  } = useLoaderData<typeof productsLoader>()

  return (
    <>
      {/* Makieta nie ma nagłówka; czytniki ekranu potrzebują go, żeby nazwać stronę */}
      <h1 className="sr-only">Products</h1>
      <ProductFilters filters={filters} companies={meta.companies} categories={meta.categories} />

      <PageContainer className="flex items-center justify-between pt-6">
        <p className="font-sans text-surface">{formatProductCount(meta.pagination.total)}</p>
      </PageContainer>
      <PageContainer className="mt-3 border-b border-surface/20" />

      <ProductGrid products={data} className="mx-auto max-w-7xl px-4 py-8 sm:px-6" />
    </>
  )
}

export default Products
