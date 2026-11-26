import type { LoaderFunctionArgs } from 'react-router'
import { featuredProductsQuery } from '../../queries/products'
import { appContext } from '../context'

export const homeLoader = ({ context }: LoaderFunctionArgs) =>
  context.get(appContext).queryClient.query(featuredProductsQuery())
