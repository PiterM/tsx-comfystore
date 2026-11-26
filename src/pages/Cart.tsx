import CartItemRow from '../components/cart/CartItemRow'
import OrderSummary from '../components/cart/OrderSummary'
import BagIcon from '../components/icons/BagIcon'
import ButtonLink from '../components/ui/ButtonLink'
import EmptyState from '../components/ui/EmptyState'
import PageContainer from '../components/ui/PageContainer'
import SectionTitle from '../components/ui/SectionTitle'
import { selectCartItems } from '../store/cartSlice'
import { useAppSelector } from '../store/hooks'

const Cart = () => {
  const items = useAppSelector(selectCartItems)

  if (items.length === 0) {
    return (
      <EmptyState
        headingAs="h1"
        icon={<BagIcon className="h-7 w-7" />}
        title="Your Cart Is Empty"
        text="Looks like you haven't added anything to your cart yet."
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
        <SectionTitle title="Shopping Cart" />
      </PageContainer>
      <PageContainer className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {items.map((item, index) => (
            <CartItemRow key={item.cartID} item={item} index={index} />
          ))}
        </div>
        <div>
          <OrderSummary />
          <ButtonLink to="/checkout" className="mt-4 w-full tracking-wide">
            PROCEED TO CHECKOUT
          </ButtonLink>
        </div>
      </PageContainer>
    </>
  )
}

export default Cart
