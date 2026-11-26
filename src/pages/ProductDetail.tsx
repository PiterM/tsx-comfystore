import { Link, useFetcher, useLoaderData, useSearchParams } from 'react-router'
import ColorPicker from '../components/products/ColorPicker'
import Button from '../components/ui/Button'
import FormSelect from '../components/ui/FormSelect'
import PageContainer from '../components/ui/PageContainer'
import { MAX_AMOUNT_ON_PRODUCT_PAGE } from '../config'
import type { productDetailLoader } from '../router/loaders/productDetail'
import { formatPrice } from '../utils/formatPrice'
import { range } from '../utils/range'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const CRUMB = 'transition-colors hover:text-accent dark:hover:text-secondary'

const AMOUNTS = range(MAX_AMOUNT_ON_PRODUCT_PAGE)

const ProductDetail = () => {
  const { id, attributes } = useLoaderData<typeof productDetailLoader>()
  // Fetcher: dodanie do koszyka nie jest nawigacją, więc nie rusza historii ani przewinięcia
  const fetcher = useFetcher()
  // Kolor z linku w koszyku (SPEC.md 9.5)
  const [params] = useSearchParams()
  const linkedColor = params.get('color')
  const { title, company, image, price, description, colors } = attributes
  useDocumentTitle(title)

  return (
    <>
      <nav aria-label="Breadcrumb">
        <PageContainer className="flex items-center gap-2 pt-6 font-sans text-xs tracking-wider text-surface uppercase">
          <Link to="/" className={CRUMB}>
            Home
          </Link>{' '}
          <span aria-hidden="true" className="text-surface/50">
            /
          </span>{' '}
          <Link to="/products" className={CRUMB}>
            Products
          </Link>
        </PageContainer>
      </nav>

      <PageContainer className="grid grid-cols-1 gap-10 py-8 lg:grid-cols-2">
        <img src={image} alt={title} className="h-80 w-full rounded-lg object-cover sm:h-[450px]" />
        <div>
          <h1 className="font-display text-4xl leading-relaxed font-bold wrap-break-word text-tertiary dark:text-primary">
            {title}
          </h1>
          <p className="mt-1 font-sans wrap-break-word text-surface">{company}</p>
          <p className="mt-4 font-sans text-2xl font-semibold text-secondary">
            {formatPrice(price)}
          </p>
          <p className="mt-6 max-w-lg font-sans leading-relaxed text-surface dark:text-primary/70">
            {description}
          </p>

          {/* "key": inny produkt lub inny kolor w adresie zaczyna od nowa, z ilością 1 */}
          <fetcher.Form key={`${id}-${linkedColor}`} method="post">
            <ColorPicker colors={colors} initialColor={linkedColor} />
            <FormSelect label="Amount" name="amount" className="mt-6 max-w-[160px]">
              {AMOUNTS.map((amount) => (
                <option key={amount} value={amount}>
                  {amount}
                </option>
              ))}
            </FormSelect>
            <Button type="submit" className="mt-8" disabled={fetcher.state !== 'idle'}>
              Add to bag
            </Button>
          </fetcher.Form>
        </div>
      </PageContainer>
    </>
  )
}

export default ProductDetail
