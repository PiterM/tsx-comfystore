import { useLoaderData } from 'react-router'
import DepartmentRack from '../components/products/DepartmentRack'
import ProductGrid from '../components/products/ProductGrid'
import PageContainer from '../components/ui/PageContainer'
import SectionTitle from '../components/ui/SectionTitle'
import type { homeLoader } from '../router/loaders/home'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const Home = () => {
  useDocumentTitle('Home')
  const { data: products, meta } = useLoaderData<typeof homeLoader>()
  // "all" to pozycja filtra, nie dział
  const departments = meta.categories.filter((category) => category !== 'all')

  return (
    <>
      <section className="bg-hero">
        <PageContainer className="py-8 lg:py-10">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-balance text-tertiary sm:text-5xl dark:text-primary">
            Find a piece for your room
          </h1>
          <p className="mt-3 font-sans text-tertiary sm:text-lg dark:text-primary/80">
            Browse by department or start with the featured pieces.
          </p>
          <DepartmentRack categories={departments} />
        </PageContainer>
      </section>

      {products.length > 0 && (
        <PageContainer as="section" className="py-10 lg:py-12">
          <SectionTitle title="Featured" headingAs="h2" />
          <ProductGrid products={products} columns={4} className="mt-6" />
        </PageContainer>
      )}
    </>
  )
}

export default Home
