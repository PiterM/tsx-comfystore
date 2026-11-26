import { useLoaderData } from 'react-router'
import HeroCarousel from '../components/products/HeroCarousel'
import ProductGrid from '../components/products/ProductGrid'
import ButtonLink from '../components/ui/ButtonLink'
import PageContainer from '../components/ui/PageContainer'
import SectionTitle from '../components/ui/SectionTitle'
import type { homeLoader } from '../router/loaders/home'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const CAROUSEL_SIZE = 5

const Home = () => {
  useDocumentTitle('Home')
  const { data: products } = useLoaderData<typeof homeLoader>()

  return (
    <>
      <PageContainer
        as="section"
        className="grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2 lg:py-16"
      >
        <div>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-tight font-bold text-tertiary dark:text-primary">
            We are changing the way people shop
          </h1>
          <p className="mt-6 font-sans text-surface lg:max-w-md dark:text-primary/70">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Magni voluptates voluptatibus
            et corrupti tempore? Deserunt tenetur eos iure maiores minima!
          </p>
          <ButtonLink to="/products" className="mt-8">
            Our Products
          </ButtonLink>
        </div>
        <HeroCarousel products={products.slice(0, CAROUSEL_SIZE)} />
      </PageContainer>

      {products.length > 0 && (
        <PageContainer as="section" className="pb-16">
          <SectionTitle title="Featured Products" headingAs="h2" />
          <ProductGrid products={products} className="mt-8" />
        </PageContainer>
      )}
    </>
  )
}

export default Home
