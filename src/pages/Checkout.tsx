import { Form, useActionData, useNavigation } from 'react-router'
import OrderSummary from '../components/cart/OrderSummary'
import PageSkeleton from '../components/layout/PageSkeleton'
import Button from '../components/ui/Button'
import FormInput from '../components/ui/FormInput'
import EmptyBag from '../components/ui/EmptyBag'
import PageContainer from '../components/ui/PageContainer'
import SectionTitle from '../components/ui/SectionTitle'
import { useFocusFirstError } from '../components/ui/useFocusFirstError'
import { useKeepSubmitterFocus } from '../components/ui/useKeepSubmitterFocus'
import type { checkoutAction } from '../router/actions/checkout'
import { selectCartItems } from '../store/cartSlice'
import { useAppSelector } from '../store/hooks'
import { useDocumentTitle } from '../components/ui/useDocumentTitle'

const Checkout = () => {
  useDocumentTitle('Checkout')
  const isEmpty = useAppSelector(selectCartItems).length === 0
  const result = useActionData<typeof checkoutAction>()
  const form = useFocusFirstError(result)
  const isSubmitting = useNavigation().formData !== undefined
  const rememberSubmitter = useKeepSubmitterFocus(isSubmitting)

  if (isEmpty) {
    // Koszyk czyści się chwilę przed przejściem do zamówień; "pusty koszyk" nie może mignąć
    if (isSubmitting) return <PageSkeleton />

    return (
      <EmptyBag
        title="Your Cart Is Empty"
        text="Add a few products to your cart before checking out."
      />
    )
  }

  return (
    <>
      <PageContainer className="pt-8">
        <SectionTitle title="Place Your Order" />
      </PageContainer>
      <PageContainer className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 font-display text-xl font-semibold text-tertiary dark:text-primary">
            Shipping Information
          </h2>
          <Form
            method="post"
            noValidate
            ref={form}
            onSubmit={rememberSubmitter}
            className="space-y-4 lg:max-w-lg"
          >
            <FormInput
              label="First Name"
              name="name"
              autoComplete="given-name"
              required
              error={result?.errors.name}
            />
            <FormInput
              label="Address"
              name="address"
              autoComplete="street-address"
              required
              error={result?.errors.address}
            />
            {/* Wyłączony przycisk blokuje też wysłanie Enterem, więc nie ma drugiego zamówienia */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Place your order
            </Button>
          </Form>
        </div>
        <div>
          <OrderSummary />
        </div>
      </PageContainer>
    </>
  )
}

export default Checkout
