import BagIcon from '../icons/BagIcon'
import ButtonLink from './ButtonLink'
import EmptyState from './EmptyState'

type EmptyBagProps = {
  title: string
  text: string
}

// Pusty koszyk, płatność bez produktów i brak zamówień: różnią się tylko tekstami.
// To zawsze jedyna treść strony, więc tytuł jest nagłówkiem h1.
const EmptyBag = ({ title, text }: EmptyBagProps) => (
  <EmptyState
    headingAs="h1"
    icon={<BagIcon className="h-7 w-7" />}
    title={title}
    text={text}
    action={
      <ButtonLink to="/products" className="mt-6">
        Browse Products
      </ButtonLink>
    }
  />
)

export default EmptyBag
