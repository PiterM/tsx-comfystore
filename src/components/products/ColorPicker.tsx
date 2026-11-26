import { useId, useState } from 'react'

// Ramka "ring" jak w makiecie oznacza wybór. Fokus ma obrys przerywany, żeby nie wyglądał
// jak drugi wybrany kolor.
const SWATCH =
  'h-7 w-7 rounded-full inline-block ring-2 ring-offset-2 ring-offset-white dark:ring-offset-accent cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dashed focus-visible:outline-accent dark:focus-visible:outline-secondary'

type ColorPickerProps = {
  colors: string[]
  // Wybrany na początku, np. z adresu strony; nieznany oznacza pierwszy z listy
  initialColor?: string | null
}

// Wybrany kolor trafia do formularza jako pole "color"
const ColorPicker = ({ colors, initialColor }: ColorPickerProps) => {
  const isOffered = colors.some((color) => color === initialColor)
  const [selected, setSelected] = useState((isOffered ? initialColor : colors[0]) ?? '')
  const labelId = useId()

  return (
    <div className="mt-8">
      <p
        id={labelId}
        className="mb-3 font-sans text-xs font-medium tracking-wider text-surface uppercase dark:text-surface/90"
      >
        Colors
      </p>
      <div role="group" aria-labelledby={labelId} className="flex gap-3">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Color ${color}`}
            aria-pressed={color === selected}
            className={`${SWATCH} ${color === selected ? 'ring-accent dark:ring-secondary' : 'ring-transparent'}`}
            style={{ backgroundColor: color }}
            onClick={() => setSelected(color)}
          />
        ))}
      </div>
      <input type="hidden" name="color" value={selected} />
    </div>
  )
}

export default ColorPicker
