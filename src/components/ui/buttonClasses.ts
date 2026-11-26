// Klasy z makiet; odstępy, szerokość i rozmiar tekstu dokłada miejsce użycia
const VARIANTS = {
  primary:
    'inline-flex items-center justify-center bg-accent dark:bg-secondary text-white dark:text-accent font-sans font-semibold rounded-lg px-6 py-3 hover:brightness-110 hover:shadow-lg active:translate-y-px transition-all duration-200',
  outline:
    'inline-flex items-center justify-center bg-transparent border-[1.5px] border-surface/50 dark:border-surface/40 text-tertiary dark:text-primary font-sans font-semibold rounded-lg px-6 py-3 hover:bg-surface/10 active:translate-y-px transition-all duration-200',
  link: 'text-secondary hover:underline font-sans font-medium',
}

export type ButtonVariant = keyof typeof VARIANTS

export const buttonClassName = (variant: ButtonVariant, className?: string) =>
  [VARIANTS[variant], className].filter(Boolean).join(' ')
