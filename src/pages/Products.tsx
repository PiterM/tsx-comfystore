import { useLoaderData } from 'react-router'
import SearchIcon from '../components/icons/SearchIcon'
import LayoutToggle from '../components/products/LayoutToggle'
import ProductFilters from '../components/products/ProductFilters'
import ProductGrid from '../components/products/ProductGrid'
import ProductList from '../components/products/ProductList'
import ButtonLink from '../components/ui/ButtonLink'
import EmptyState from '../components/ui/EmptyState'
import PageContainer from '../components/ui/PageContainer'
import Pagination from '../components/ui/Pagination'
import type { productsLoader } from '../router/loaders/products'
import { useAppSelector } from '../store/hooks'
import { selectProductsLayout } from '../store/userSlice'
import { formatProductCount } from '../utils/formatProductCount'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const RESULTS = 'mx-auto max-w-7xl px-4 py-8 sm:px-6'

const Products = () => {
  useDocumentTitle('Products')
  const {
    filters,
    products: { data, meta },
  } = useLoaderData<typeof productsLoader>()
  const Results = useAppSelector(selectProductsLayout) === 'grid' ? ProductGrid : ProductList

  return (
    <>
      {/* Makieta nie ma nagłówka; czytniki ekranu potrzebują go, żeby nazwać stronę */}
      <h1 className="sr-only">Products</h1>
      <ProductFilters filters={filters} companies={meta.companies} categories={meta.categories} />

      <PageContainer className="flex items-center justify-between pt-6">
        {/* "data-page-start": tu trafia fokus po zmianie strony */}
        <p data-page-start tabIndex={-1} className="font-sans text-surface">
          {formatProductCount(meta.pagination.total)}
        </p>
        <LayoutToggle />
      </PageContainer>
      <PageContainer className="mt-3 border-b border-surface/20" />

      {data.length > 0 ? (
        <Results products={data} className={RESULTS} />
      ) : (
        <EmptyState
          icon={<SearchIcon className="h-7 w-7" />}
          title="No products found"
          text="Sorry, no products matched your search. Try adjusting your filters."
          action={
            <ButtonLink to="/products" className="mt-6">
              Reset filters
            </ButtonLink>
          }
        />
      )}
      <Pagination page={meta.pagination.page} pageCount={meta.pagination.pageCount} />
    </>
  )
}

export default Products
