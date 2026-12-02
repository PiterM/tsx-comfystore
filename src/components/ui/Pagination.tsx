import type { MouseEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getPagination } from '../../utils/pagination'
import PageContainer from './PageContainer'
import { useFocusAfterPaging } from './useFocusAfterPaging'

// Klasy z makiet
const LINK = 'px-3 py-1.5 rounded-lg text-sm font-sans'
const STEP = `${LINK} text-surface hover:bg-surface/10`
// Wyłączony krok: wyblakły, bez tła pod kursorem. Elementy wyłączone nie podlegają wymaganiom
// kontrastu (WCAG 1.4.3), więc 50% szarości wystarcza.
const STEP_OFF = `${LINK} text-surface/50 cursor-not-allowed`
const CURRENT = `${LINK} font-medium bg-accent dark:bg-secondary text-white dark:text-accent`
const OTHER = `${LINK} font-medium text-tertiary dark:text-primary hover:bg-surface/10`

const stay = (event: MouseEvent) => event.preventDefault()

type PaginationProps = {
  page: number
  pageCount: number
}

// Numer strony trafia do adresu obok pozostałych parametrów, więc filtry zostają
const Pagination = ({ page, pageCount }: PaginationProps) => {
  const [params] = useSearchParams()
  const rememberClick = useFocusAfterPaging()
  const pagination = getPagination(page, pageCount)
  if (!pagination) return null

  const { currentPage, items, previousPage, nextPage } = pagination

  const toPage = (target: number) => {
    const next = new URLSearchParams(params)
    next.set('page', String(target))
    return { search: `?${next}` }
  }

  // Na skrajnej stronie to nadal link: użytkownik klawiatury nie traci fokusu
  const step = (label: string, target: number | null) => (
    <Link
      to={toPage(target ?? currentPage)}
      className={target === null ? STEP_OFF : STEP}
      aria-disabled={target === null || undefined}
      onClick={target === null ? stay : rememberClick}
    >
      {label}
    </Link>
  )

  return (
    <nav aria-label="Pagination">
      <PageContainer className="flex justify-center py-8 sm:justify-end">
        <div className="flex flex-wrap items-center gap-1">
          {step('Prev', previousPage)}
          {items.map((item, index) =>
            item === 'ellipsis' ? (
              <span key={`gap-${index}`} className="px-2 text-surface/60">
                ...
              </span>
            ) : (
              <Link
                key={item}
                to={toPage(item)}
                className={item === currentPage ? CURRENT : OTHER}
                aria-current={item === currentPage ? 'page' : undefined}
                onClick={rememberClick}
              >
                {item}
              </Link>
            )
          )}
          {step('Next', nextPage)}
        </div>
      </PageContainer>
    </nav>
  )
}

export default Pagination
