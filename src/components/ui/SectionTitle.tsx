type SectionTitleProps = {
  title: string
  // Na stronie głównej to nagłówek sekcji, nie strony
  headingAs?: 'h1' | 'h2'
}

// Bez własnego kontenera: w makietach pod linią bywa jeszcze treść w tym samym bloku
const SectionTitle = ({ title, headingAs: Heading = 'h1' }: SectionTitleProps) => (
  <>
    <Heading className="font-display text-2xl font-bold text-tertiary dark:text-primary">
      {title}
    </Heading>
    <div className="mt-4 border-b border-surface/20" />
  </>
)

export default SectionTitle
