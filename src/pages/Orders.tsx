import { useLoaderData } from 'react-router'
import BagIcon from '../components/icons/BagIcon'
import OrderCards from '../components/orders/OrderCards'
import OrdersTable from '../components/orders/OrdersTable'
import ButtonLink from '../components/ui/ButtonLink'
import EmptyState from '../components/ui/EmptyState'
import PageContainer from '../components/ui/PageContainer'
import Pagination from '../components/ui/Pagination'
import SectionTitle from '../components/ui/SectionTitle'
import type { ordersLoader } from '../router/loaders/orders'

const Orders = () => {
  const {
    data,
    meta: {
      pagination: { page, pageCount, total },
    },
  } = useLoaderData<typeof ordersLoader>()

  // Tego widoku nie ma w makietach (SPEC.md 9.8)
  if (total === 0) {
    return (
      <EmptyState
        headingAs="h1"
        icon={<BagIcon className="h-7 w-7" />}
        title="No Orders Yet"
        text="Orders you place will show up here."
        action={
          <ButtonLink to="/products" className="mt-6">
            Browse Products
          </ButtonLink>
        }
      />
    )
  }

  return (
    <>
      <PageContainer className="pt-8">
        <SectionTitle title="Your Orders" />
        <p className="py-6 font-sans text-surface">Total Orders: {total}</p>
      </PageContainer>
      <OrdersTable orders={data} />
      <OrderCards orders={data} />
      {pageCount > 1 ? (
        <Pagination page={page} pageCount={pageCount} />
      ) : (
        // Odstęp z orders.html, gdy nie ma paginacji
        <div className="h-10" />
      )}
    </>
  )
}

export default Orders
