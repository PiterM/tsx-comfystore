import CartItemRow from '../components/cart/CartItemRow'
import OrderSummary from '../components/cart/OrderSummary'
import { useFocusAfterRemoval } from '../components/cart/useFocusAfterRemoval'
import ButtonLink from '../components/ui/ButtonLink'
import EmptyBag from '../components/ui/EmptyBag'
import PageContainer from '../components/ui/PageContainer'
import SectionTitle from '../components/ui/SectionTitle'
import { selectCartItems } from '../store/cartSlice'
import { useAppSelector } from '../store/hooks'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const Cart = () => {
  useDocumentTitle('Cart')
  const items = useAppSelector(selectCartItems)
  const rememberRemoval = useFocusAfterRemoval(items.length)

  if (items.length === 0) {
    return (
      <EmptyBag
        title="Your Cart Is Empty"
        text="Looks like you haven't added anything to your cart yet."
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
            <CartItemRow
              key={item.cartID}
              item={item}
              index={index}
              onRemove={() => rememberRemoval(index)}
            />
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
