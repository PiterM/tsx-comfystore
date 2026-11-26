import { Link, useFetcher } from 'react-router'
import type { CartItem } from '../../api/types'
import { MAX_AMOUNT_PER_LINE } from '../../config'
import { calculateLineTotal } from '../../utils/cartTotals'
import { formatPrice } from '../../utils/formatPrice'
import { range } from '../../utils/range'
import Button from '../ui/Button'
import { entryDelay } from '../ui/entryDelay'
import FormSelect from '../ui/FormSelect'
import ColorDot from './ColorDot'

const AMOUNTS = range(MAX_AMOUNT_PER_LINE)

type CartItemRowProps = {
  item: CartItem
  // Pozycja na liście, od niej zależy opóźnienie animacji
  index: number
  onRemove: () => void
}

const CartItemRow = ({ item, index, onRemove }: CartItemRowProps) => {
  const { cartID, productID, title, company, image, productColor, amount } = item
  const fetcher = useFetcher()

  return (
    <div
      style={entryDelay(index)}
      className="animate-entry flex flex-col gap-4 border-b border-surface/20 py-5 sm:flex-row"
    >
      {/* Strona produktu otwiera się z kolorem tej pozycji. "sm:self-start": link, a więc i obrys
          fokusu, ma wysokość zdjęcia, a nie całego wiersza. */}
      <Link
        to={{
          pathname: `/products/${productID}`,
          search: `?${new URLSearchParams({ color: productColor })}`,
        }}
        className="shrink-0 rounded-lg sm:self-start"
      >
        <img src={image} alt={title} className="h-28 w-full rounded-lg object-cover sm:w-28" />
      </Link>
      <div className="min-w-0 flex-1">
        <h3 className="font-display leading-relaxed font-semibold wrap-break-word text-tertiary dark:text-primary">
          {title}
        </h3>
        <p className="font-sans text-sm wrap-break-word text-surface">{company}</p>
        <p className="mt-1 flex items-center gap-2 font-sans text-sm text-surface">
          Color: <ColorDot color={productColor} />
        </p>
      </div>

      <div className="sm:w-32">
        <FormSelect
          label="Amount"
          name="amount"
          compact
          value={amount}
          onChange={(event) =>
            fetcher.submit(
              { intent: 'update-amount', cartID, amount: event.target.value },
              { method: 'post' }
            )
          }
        >
          {AMOUNTS.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </FormSelect>
        <fetcher.Form method="post" onSubmit={onRemove}>
          <input type="hidden" name="cartID" value={cartID} />
          <Button
            type="submit"
            name="intent"
            value="remove"
            variant="link"
            className="mt-2 text-sm"
            disabled={fetcher.state !== 'idle'}
          >
            Remove
          </Button>
        </fetcher.Form>
      </div>

      <p className="text-right font-sans font-semibold text-tertiary sm:w-24 dark:text-primary">
        {formatPrice(calculateLineTotal(item))}
      </p>
    </div>
  )
}

export default CartItemRow
