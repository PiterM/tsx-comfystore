// Znak metki: najechanie i fokus z klawiatury na logo, przyciskach i ikonach nagłówka
// (SPEC.md 3.6). Warianty "dark:" są potrzebne, żeby wygrać z kolorem tekstu ciemnego motywu.
export const TAG_HOVER =
  'rounded-sm transition-colors hover:bg-secondary hover:text-accent focus-visible:bg-secondary focus-visible:text-accent dark:hover:text-accent dark:focus-visible:text-accent'

// Pozycje menu głównego są podświetlane spokojniej niż reszta nagłówka: sam jasny złoty podkład
// i cienki obrys fokusu w ciemniejszym złocie
const MENU_RING = 'focus-visible:outline-1 focus-visible:outline-(--text-secondary)'

export const MENU_HOVER = `rounded-sm transition-colors hover:bg-secondary/15 focus-visible:bg-secondary/15 ${MENU_RING}`

export const MENU_ACTIVE = `rounded-sm bg-secondary/25 font-bold text-accent dark:text-primary ${MENU_RING}`

// Przyciski i linki z samą ikoną w nagłówku
export const TAG_ICON = `p-1.5 text-tertiary dark:text-primary ${TAG_HOVER}`

// Metka pod zdjęciem: złoci się razem z całym linkiem, który ma klasę "group". Tekst na złotym
// jest ciemny w obu motywach.
export const TAG_PANEL =
  'transition-colors group-hover:bg-secondary group-focus-visible:bg-secondary'

export const TAG_PANEL_TEXT =
  'group-hover:text-accent group-focus-visible:text-accent dark:group-hover:text-accent dark:group-focus-visible:text-accent'
