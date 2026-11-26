import { useEffect, useRef } from 'react'
import { Form, useLocation } from 'react-router'
import { MAX_PRICE_FILTER_CENTS, PRICE_FILTER_STEP_CENTS } from '../../config'
import { formatPrice } from '../../utils/formatPrice'
import type { ProductFilters as Filters, SortOrder } from '../../utils/productFilters'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'
import Card from '../ui/Card'
import FormCheckbox from '../ui/FormCheckbox'
import FormInput from '../ui/FormInput'
import FormRange from '../ui/FormRange'
import FormSelect from '../ui/FormSelect'
import PageContainer from '../ui/PageContainer'

const SORT_LABELS: Record<SortOrder, string> = {
  'a-z': 'a-z',
  'z-a': 'z-a',
  low: 'price: low to high',
  high: 'price: high to low',
}

const toOptions = (values: string[]) =>
  values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ))

type ProductFiltersProps = {
  filters: Filters
  companies: string[]
  categories: string[]
}

// Formularz GET: wysłanie zapisuje pola w adresie, a numer strony przy tym znika
const ProductFilters = ({ filters, companies, categories }: ProductFiltersProps) => {
  const { key } = useLocation()
  const fields = useRef<HTMLDivElement>(null)
  // Pole, z którego wysłano formularz (np. klawiszem Enter), i adres, pod którym to było
  const submitted = useRef<{ name: string; key: string } | null>(null)

  // Nowe pola gubią fokus, więc po wysłaniu wraca do tego samego pola
  useEffect(() => {
    const sent = submitted.current
    // Efekt poprzedniego rysowania może ruszyć dopiero po wysłaniu; czekamy na nowy adres
    if (!sent || sent.key === key) return
    submitted.current = null
    // Jeśli użytkownik przeszedł już gdzie indziej, nie zabieramy mu fokusu
    if (document.activeElement !== document.body) return

    const field = fields.current?.querySelector<HTMLElement>(`[name="${sent.name}"]`)
    field?.focus()
    if (field instanceof HTMLInputElement && field.type === 'text') {
      field.setSelectionRange(field.value.length, field.value.length)
    }
  }, [key])

  const rememberField = () => {
    const active = document.activeElement
    const name = fields.current?.contains(active) ? active?.getAttribute('name') : null
    submitted.current = name ? { name, key } : null
  }

  return (
    <PageContainer className="pt-8">
      <Card className="p-6">
        <Form
          method="get"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={rememberField}
        >
          {/* Pola są niekontrolowane. Nowy klucz po każdej nawigacji (także "Reset" i cofnięciu)
              tworzy je od nowa z wartości z adresu. "contents" nie psuje siatki. */}
          <div key={key} ref={fields} className="contents">
            <FormInput label="Search Product" name="search" defaultValue={filters.search} />
            <FormSelect label="Select Company" name="company" defaultValue={filters.company}>
              {toOptions(companies)}
            </FormSelect>
            <FormSelect label="Select Category" name="category" defaultValue={filters.category}>
              {toOptions(categories)}
            </FormSelect>
            <FormSelect label="Sort By" name="order" defaultValue={filters.order}>
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </FormSelect>
            <FormRange
              label="Select Price"
              name="price"
              min={0}
              max={MAX_PRICE_FILTER_CENTS}
              step={PRICE_FILTER_STEP_CENTS}
              defaultValue={filters.price}
              formatValue={formatPrice}
              className="lg:col-span-2"
            />
            <FormCheckbox label="Free Shipping" name="shipping" defaultChecked={filters.shipping} />
          </div>

          <div className="flex flex-col justify-end gap-3 sm:col-span-2 sm:flex-row lg:col-span-1 lg:flex-col">
            <Button type="submit" className="flex-1">
              Search
            </Button>
            <ButtonLink variant="outline" to="/products" className="flex-1">
              Reset
            </ButtonLink>
          </div>
        </Form>
      </Card>
    </PageContainer>
  )
}

export default ProductFilters
