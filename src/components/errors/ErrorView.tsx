import { LuPackageX, LuSearchX, LuServerCrash, LuTriangleAlert, LuWifiOff } from 'react-icons/lu'
import type { IconType } from 'react-icons'
import { useRevalidator } from 'react-router'
import Button from '../ui/Button'
import ButtonLink from '../ui/ButtonLink'
import EmptyState from '../ui/EmptyState'
import type { ErrorKind } from './getErrorKind'
import { useDocumentTitle } from '../ui/useDocumentTitle'

export type ErrorViewKind = ErrorKind | 'product-not-found'

type View = {
  Icon: IconType
  title: string
  text: string
  // Bez linku widok proponuje ponowienie
  link?: { to: string; label: string }
}

const HOME_LINK = { to: '/', label: 'Back home' }

// Teksty są stałe: komunikaty błędów i odpowiedzi API nie trafiają na ekran
const VIEWS: Record<ErrorViewKind, View> = {
  'not-found': {
    Icon: LuSearchX,
    title: 'Page not found',
    text: 'The page you are looking for does not exist or has been moved.',
    link: HOME_LINK,
  },
  'product-not-found': {
    Icon: LuPackageX,
    title: 'Product not found',
    text: 'This product does not exist or is no longer available.',
    link: { to: '/products', label: 'Browse Products' },
  },
  server: {
    Icon: LuServerCrash,
    title: 'Something went wrong',
    text: 'The server could not complete the request. Please try again in a moment.',
  },
  network: {
    Icon: LuWifiOff,
    title: 'Cannot reach the server',
    text: 'Check your connection and try again. The server can be slow to wake up.',
  },
  unexpected: {
    Icon: LuTriangleAlert,
    title: 'Unexpected error',
    text: 'Something broke on this page. Please start again from the home page.',
    link: HOME_LINK,
  },
}

// Ponowienie to ponowne uruchomienie loaderów bieżącego adresu
const RetryButton = () => {
  const { revalidate, state } = useRevalidator()

  return (
    <Button className="mt-6" disabled={state === 'loading'} onClick={() => void revalidate()}>
      Try again
    </Button>
  )
}

const ErrorView = ({ kind }: { kind: ErrorViewKind }) => {
  const { Icon, title, text, link } = VIEWS[kind]
  useDocumentTitle(title)

  return (
    <EmptyState
      headingAs="h1"
      icon={<Icon aria-hidden="true" className="h-7 w-7" strokeWidth={1.5} />}
      title={title}
      text={text}
      action={
        link ? (
          <ButtonLink to={link.to} className="mt-6">
            {link.label}
          </ButtonLink>
        ) : (
          <RetryButton />
        )
      }
    />
  )
}

export default ErrorView
