import { parsePositiveInt } from '../utils/parsePositiveInt'

// Pod "/products/..." liczba oznacza produkt, a słowo kategorię (SPEC.md 5.1)
export const isProductAddress = (segment: string | undefined) => parsePositiveInt(segment) !== null
