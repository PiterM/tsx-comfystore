import { data } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { productQuery } from '../../queries/products'
import { parsePositiveInt } from '../../utils/parsePositiveInt'
import { appContext } from '../context'

export const productDetailLoader = async ({ context, params }: LoaderFunctionArgs) => {
  const id = parsePositiveInt(params.productOrCategory)
  // Na nieliczbowe id API odpowiada błędem 500, a to po prostu nieistniejący produkt
  if (id === null) throw data(null, { status: 404, statusText: 'Not Found' })

  const response = await context.get(appContext).queryClient.query(productQuery(id))
  return response.data
}
