import { Link, useFetcher, useLoaderData, useNavigate, useParams } from 'react-router'
import ColorPicker from '../components/products/ColorPicker'
import Button from '../components/ui/Button'
import FormSelect from '../components/ui/FormSelect'
import PageContainer from '../components/ui/PageContainer'
import { MAX_AMOUNT_ON_PRODUCT_PAGE } from '../config'
import type { productDetailLoader } from '../router/loaders/productDetail'
import { formatPrice } from '../utils/formatPrice'
import { parsePositiveInt } from '../utils/parsePositiveInt'
import { range } from '../utils/range'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const CRUMB = 'transition-colors hover:text-accent dark:hover:text-secondary'

const AMOUNTS = range(MAX_AMOUNT_ON_PRODUCT_PAGE)

const ProductDetail = () => {
  const { id, attributes } = useLoaderData<typeof productDetailLoader>()
  // Fetcher: dodanie do koszyka nie jest nawigacją, więc nie rusza historii ani przewinięcia
  const fetcher = useFetcher()
  const { title, company, image, price, description, colors } = attributes
  useDocumentTitle(title)

  // Wybrany kolor jest w adresie jako numer od 1 (SPEC.md 9.5); brak i błędny oznaczają pierwszy
  const { colorId } = useParams()
  const selectedColor = colors[(parsePositiveInt(colorId) ?? 1) - 1] ?? colors[0] ?? ''
  const navigate = useNavigate()
  const selectColor = (color: string) =>
    // Zmiana koloru nie dodaje wpisu w historii i nie przewija strony
    void navigate(`/products/${id}/${colors.indexOf(color) + 1}`, {
      replace: true,
      preventScrollReset: true,
    })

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

          {/* "key": inny produkt zaczyna od nowa, z ilością 1 */}
          <fetcher.Form key={id} method="post">
            <ColorPicker colors={colors} selected={selectedColor} onSelect={selectColor} />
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
