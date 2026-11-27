// Znak metki: tak samo w całej aplikacji oznacza najechanie, fokus z klawiatury i wybrany element
// (SPEC.md 3.6). Warianty "dark:" są potrzebne, żeby wygrać z kolorem tekstu ciemnego motywu.
export const TAG_HOVER =
  'rounded-sm transition-colors hover:bg-secondary hover:text-accent focus-visible:bg-secondary focus-visible:text-accent dark:hover:text-accent dark:focus-visible:text-accent'

export const TAG_ACTIVE = 'rounded-sm bg-secondary text-accent'

// Przyciski i linki z samą ikoną w nagłówku
export const TAG_ICON = `p-1.5 text-tertiary dark:text-primary ${TAG_HOVER}`
