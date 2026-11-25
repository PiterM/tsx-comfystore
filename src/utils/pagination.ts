export type Pagination = {
  currentPage: number
  items: (number | 'ellipsis')[]
  previousPage: number | null
  nextPage: number | null
}

const MAX_PAGES_SHOWN_IN_FULL = 3

const range = (length: number) => Array.from({ length }, (_, index) => index + 1)

// Pierwsza, bieżąca i ostatnia strona, z wielokropkiem w miejscu przerw
const collapse = (currentPage: number, pageCount: number): Pagination['items'] => {
  const pages = [...new Set([1, currentPage, pageCount])]

  return pages.flatMap((page, index) =>
    index > 0 && page - pages[index - 1] > 1 ? ['ellipsis' as const, page] : [page]
  )
}

// Zwraca null, gdy paginacji nie należy pokazywać
export const getPagination = (page: number, pageCount: number): Pagination | null => {
  if (!Number.isInteger(pageCount) || pageCount <= 1) return null

  const currentPage = Number.isInteger(page) ? Math.min(Math.max(page, 1), pageCount) : 1

  return {
    currentPage,
    items:
      pageCount <= MAX_PAGES_SHOWN_IN_FULL ? range(pageCount) : collapse(currentPage, pageCount),
    previousPage: currentPage > 1 ? currentPage - 1 : null,
    nextPage: currentPage < pageCount ? currentPage + 1 : null,
  }
}
