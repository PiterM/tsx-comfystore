import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { productsListQuery } from '../../queries/products'
import { formatProductCount } from '../../utils/formatProductCount'
import { parseProductFilters } from '../../utils/productFilters'
import { productsPath } from '../../utils/productsPath'
import Skeleton from '../ui/Skeleton'
import TagHole from '../ui/TagHole'
import { TAG_PANEL, TAG_PANEL_TEXT } from '../ui/tagMark'

// Stały rozmiar, więc zdjęcie, które dojdzie później, niczego nie przesuwa
const PHOTO = 'block h-16 w-24 shrink-0 md:h-40 md:w-full lg:h-56'

type DepartmentBayProps = {
  category: string
}

// Przęsło regału: dział ze zdjęciem i liczbą produktów, prowadzący do swojej listy
const DepartmentBay = ({ category }: DepartmentBayProps) => {
  // To samo zapytanie, którym lista czyta adres działu (domyślne filtry i kategoria), więc po
  // kliknięciu dane są już w cache. Błąd nie psuje strony: przęsło zostaje bez zdjęcia i liczby,
  // a link działa.
  const filters = { ...parseProductFilters(new URLSearchParams()), category }
  const { data, isPending } = useQuery(productsListQuery(filters))
  // Wyróżnione produkty są już na półce niżej, więc dział pokazuje raczej inny. Jeśli wszystkie
  // są wyróżnione, bierze pierwszy.
  const shown = data?.data.find((product) => !product.attributes.featured) ?? data?.data[0]
  const image = shown?.attributes.image

  const renderPhoto = () => {
    if (image) return <img src={image} alt="" className={`${PHOTO} object-cover`} />
    if (isPending) return <Skeleton className={PHOTO} />
    return <span aria-hidden="true" className={`${PHOTO} bg-surface/15`} />
  }

  return (
    <Link
      to={productsPath(category)}
      className="group flex h-full overflow-hidden rounded-sm bg-neutral md:flex-col dark:bg-accent"
    >
      {renderPhoto()}
      <div
        className={`relative flex min-w-0 flex-1 items-center justify-between gap-3 py-2 pr-9 pl-3 md:block md:py-3 ${TAG_PANEL}`}
      >
        <TagHole />
        <div
          className={`font-display text-lg font-bold wrap-break-word text-tertiary dark:text-primary ${TAG_PANEL_TEXT}`}
        >
          {category}
        </div>{' '}
        {/* "h-5": miejsce na liczbę jest zajęte, zanim przyjdzie */}
        <div className={`h-5 font-sans text-sm whitespace-nowrap text-surface ${TAG_PANEL_TEXT}`}>
          {data && formatProductCount(data.meta.pagination.total)}
          {isPending && <Skeleton className="h-4 w-16" />}
        </div>
      </div>
    </Link>
  )
}

export default DepartmentBay
