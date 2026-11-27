import { useEffect, useState } from 'react'
import type { FocusEvent, PointerEvent } from 'react'
import { Link } from 'react-router'
import type { Product } from '../../api/types'
import ChevronLeftIcon from '../icons/ChevronLeftIcon'
import ChevronRightIcon from '../icons/ChevronRightIcon'
import { useReducedMotion } from './useReducedMotion'

const AUTO_ADVANCE_MS = 5000

const ARROW =
  'absolute top-1/2 -translate-y-1/2 bg-primary/90 hover:bg-primary text-accent rounded-full h-9 w-9 flex items-center justify-center shadow-card transition-colors'

type HeroCarouselProps = {
  products: Product[]
}

const HeroCarousel = ({ products }: HeroCarouselProps) => {
  // Obiekt, nie sama liczba: każdy wybór, nawet tego samego slajdu, zaczyna odliczanie od nowa
  const [slide, setSlide] = useState({ index: 0 })
  const [isHovered, setHovered] = useState(false)
  const [hasKeyboardFocus, setKeyboardFocus] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const count = products.length
  // Po odświeżeniu danych produktów może być mniej
  const active = count ? slide.index % count : 0
  const isRunning = count > 1 && !isHovered && !hasKeyboardFocus && !prefersReducedMotion

  useEffect(() => {
    if (!isRunning) return
    const timer = setTimeout(
      () => setSlide(({ index }) => ({ index: (index + 1) % count })),
      AUTO_ADVANCE_MS
    )
    return () => clearTimeout(timer)
  }, [slide, isRunning, count])

  const goTo = (index: number) => setSlide({ index: (index + count) % count })

  // Tylko mysz: po dotknięciu ekranu "najechanie" trwałoby do dotknięcia czegoś innego
  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') setHovered(true)
  }

  // Tylko fokus z klawiatury: po kliknięciu myszą przycisk też ma fokus, a karuzela ma jechać dalej
  const handleFocus = (event: FocusEvent) => {
    if (event.target.matches(':focus-visible')) setKeyboardFocus(true)
  }

  const handleBlur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false)
  }

  if (!count) return null

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products"
      // Kobaltowy obrys fokusu ginąłby na zdjęciach, więc tutaj jest żółty
      className="relative overflow-hidden rounded-2xl bg-accent [--focus-ring:var(--color-secondary)]"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={() => setHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {products.map(({ id, attributes }, index) => (
            <Link
              key={id}
              to={`/products/${id}`}
              // Slajd poza kadrem nie może dostać fokusu, bo przeglądarka przewinęłaby karuzelę
              inert={index !== active}
              className="group relative block w-full shrink-0 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-secondary"
            >
              <img
                src={attributes.image}
                alt={attributes.title}
                className="h-80 w-full object-cover transition-transform duration-300 group-hover:scale-105 sm:h-[420px]"
              />
              <div className="absolute inset-0 bg-accent/0 transition-colors duration-200 group-hover:bg-accent/10" />
              <span className="absolute top-4 left-4 rounded-lg bg-primary/95 px-3 py-1.5 font-display text-sm font-semibold text-accent shadow-card">
                {attributes.title}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            className={`${ARROW} left-3`}
            onClick={() => goTo(active - 1)}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            className={`${ARROW} right-3`}
            onClick={() => goTo(active + 1)}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {products.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === active ? 'true' : undefined}
                className={`h-2.5 w-2.5 rounded-full transition-colors hover:bg-secondary ${
                  index === active ? 'bg-secondary' : 'bg-primary/40'
                }`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default HeroCarousel
