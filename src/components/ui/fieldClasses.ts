// Klasy z makiet, wspólne dla pól formularzy

export const LABEL_TEXT =
  'font-sans text-xs font-medium uppercase tracking-wider text-surface dark:text-surface/90'

// Tło w jasnym motywie dokłada pole: w makietach to domyślne style przeglądarki,
// a Tailwind v4 robi kontrolki przezroczystymi
export const CONTROL =
  'w-full rounded-lg border border-surface/40 dark:border-surface/30 dark:bg-accent dark:text-primary px-3 py-2 font-sans text-sm focus:outline-hidden focus:ring-2 focus:ring-accent dark:focus:ring-secondary focus:ring-offset-2 dark:focus:ring-offset-accent transition-shadow'

// Kolor zaznaczenia suwaka i pola wyboru
export const CHOICE_ACCENT = 'accent-[#1A1A1A] dark:accent-[#C9A84C]'
