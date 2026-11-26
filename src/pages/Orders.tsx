import { useLoaderData } from 'react-router'
import OrderCards from '../components/orders/OrderCards'
import OrdersTable from '../components/orders/OrdersTable'
import EmptyBag from '../components/ui/EmptyBag'
import PageContainer from '../components/ui/PageContainer'
import Pagination from '../components/ui/Pagination'
import SectionTitle from '../components/ui/SectionTitle'
import type { ordersLoader } from '../router/loaders/orders'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const Orders = () => {
  useDocumentTitle('Orders')
  const {
    data,
    meta: {
      pagination: { page, pageCount, total },
    },
  } = useLoaderData<typeof ordersLoader>()

  // Tego widoku nie ma w makietach (SPEC.md 9.8)
  if (total === 0) {
    return <EmptyBag title="No Orders Yet" text="Orders you place will show up here." />
  }

  return (
    <>
      <PageContainer className="pt-8">
        <SectionTitle title="Your Orders" />
        {/* "data-page-start": tu trafia fokus po zmianie strony */}
        <p data-page-start tabIndex={-1} className="py-6 font-sans text-surface">
          Total Orders: {total}
        </p>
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
