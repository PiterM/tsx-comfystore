import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { MAX_AMOUNT_ON_PRODUCT_PAGE, MAX_AMOUNT_PER_LINE } from '../../config'
import { productQuery } from '../../queries/products'
import { itemAdded, selectCartItems } from '../../store/cartSlice'
import { isValidAmount } from '../../utils/isValidAmount'
import { parsePositiveInt } from '../../utils/parsePositiveInt'
import { appContext } from '../context'

// Z formularza bierzemy tylko kolor i ilość; cena i reszta pochodzą z danych produktu
export const addToCartAction = async ({ context, params, request }: ActionFunctionArgs) => {
  const { store, queryClient } = context.get(appContext)
  const form = await request.formData()
  const fail = () => {
    toast.error('Could not add this item to your cart')
    return null
  }

  const id = parsePositiveInt(params.productOrCategory)
  if (id === null) return fail()

  // Błąd pobrania nie może zastąpić strony produktu widokiem błędu
  const response = await queryClient.query(productQuery(id)).catch(() => null)
  if (!response) return fail()

  const { title, company, image, price, colors } = response.data.attributes
  const color = form.get('color')
  const amount = Number(form.get('amount'))
  const isOffered = isValidAmount(amount, MAX_AMOUNT_ON_PRODUCT_PAGE)
  if (typeof color !== 'string' || !colors.includes(color) || !isOffered) return fail()

  const line = selectCartItems(store.getState()).find(
    (item) => item.productID === id && item.productColor === color
  )
  const wanted = (line?.amount ?? 0) + amount

  const colorId = colors.indexOf(color) + 1
  store.dispatch(
    itemAdded({ productID: id, title, company, image, price, productColor: color, colorId, amount })
  )

  if (wanted > MAX_AMOUNT_PER_LINE) {
    toast.info(`Your cart holds at most ${MAX_AMOUNT_PER_LINE} of this item`)
  } else {
    toast.success('Item added to your cart')
  }
  return null
}
